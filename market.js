// The save clock stays monotonic so animal due dates and daily jobs cross years intact.
const PeachCrops = (() => {
  const seasons = '春夏秋冬',
    length = 10;
  const crops = {
    turnip: { name: '萝卜', days: 1, cost: 4, sell: 10, sow: seasons },
    carrot: { name: '胡萝卜', days: 2, cost: 8, sell: 22, sow: '春秋冬' },
    tomato: { name: '番茄', days: 3, cost: 14, sell: 38, sow: '春夏', again: 2, cuts: 3 },
    corn: { name: '玉米', days: 4, cost: 22, sell: 58, sow: '夏秋', again: 3, cuts: 2 },
    pumpkin: { name: '南瓜', days: 5, cost: 32, sell: 82, sow: '夏秋' },
    strawberry: { name: '草莓', days: 3, cost: 18, sell: 32, sow: '冬春', again: 2, cuts: 3 },
  };
  const grades = ['普通', '银星', '金星'];
  const item = (id, rank) => id + ['', 'Silver', 'Gold'][rank];
  const seasonIndex = (day) => Math.floor((day - 1) / length) % seasons.length;
  function calendar(day) {
    const index = seasonIndex(day),
      date = ((day - 1) % length) + 1,
      year = Math.floor((day - 1) / (length * 4)) + 1;
    return { index, year, date, season: seasons[index], left: length - date };
  }
  function stamp(day) {
    const { year, date, season } = calendar(day);
    return (year > 1 ? year + '年 ' : '') + season + ' ' + date + ' 日';
  }
  const canSow = (id, day) => Object.hasOwn(crops, id) && crops[id].sow.includes(seasons[seasonIndex(day)]);
  const cycle = (q) => (q.cuts ? crops[q.crop].again : crops[q.crop].days);
  const rank = (q, day) => Number(!q.missed) + Number(q.ripe === day);
  const again = (q, day) => q.cuts + 1 < (crops[q.crop].cuts ?? 1) && canSow(q.crop, day);
  const plant = (crop = null, cuts = 0) => ({
    crop,
    state: crop ? 1 : 0,
    days: 0,
    cuts,
    missed: false,
    ripe: 0,
  });
  function restore(data, state, day) {
    const id = typeof data?.[0] === 'string' && Object.hasOwn(crops, data[0]) ? data[0] : 'turnip';
    const cuts = Number.isInteger(data?.[2]) && data[2] > 0 && data[2] < (crops[id].cuts ?? 1) ? data[2] : 0;
    const q = plant(id, cuts),
      duration = cycle(q);
    q.state = state;
    q.days =
      state === 3 ? duration : Number.isInteger(data?.[1]) ? Math.max(0, Math.min(duration - 1, data[1])) : 0;
    q.missed = data?.[3] === true;
    if (state === 3)
      q.ripe = Number.isSafeInteger(data?.[4]) && data[4] > 0 && data[4] <= day ? data[4] : day;
    return q;
  }
  function midnight(q, day) {
    if (q.state === 1) q.missed = true;
    if (q.state !== 2) return false;
    q.days++;
    q.state = q.days >= cycle(q) ? 3 : 1;
    if (q.state === 3) q.ripe = day;
    return q.state === 3;
  }
  // Estimate full harvests with daily watering, including the last cycle
  // already started before a season change.
  function forecast(c, day) {
    let count = 1,
      days = c.days;
    while (count < (c.cuts ?? 1) && c.sow.includes(seasons[seasonIndex(day + days)])) {
      count++;
      days += c.again;
    }
    return { count, days };
  }
  return {
    crops,
    grades,
    item,
    calendar,
    stamp,
    seasons,
    length,
    seasonIndex,
    canSow,
    plant,
    cycle,
    rank,
    again,
    restore,
    midnight,
    forecast,
  };
})();
// Shop prices are in whole G. Inventory keys remain stable across save versions.
const PeachMarket = (() => {
  const { crops, grades, item, calendar, stamp, seasons, canSow, forecast } = PeachCrops;
  const seeds = Object.keys(crops).map((id) => id + 'Seed');
  const goods = {
    cup: { name: '榉木杯', buy: 16, sell: 9 },
    duck: { name: '木雕小鸭', buy: 28, sell: 17 },
    tea: { name: '桂花茶', buy: 9, sell: 5 },
    cake: { name: '红豆团子', buy: 15, sell: 9 },
    egg: { name: '鸡蛋', sell: 12 },
    milk: { name: '鲜奶', sell: 16 },
    truffle: { name: '松露', sell: 24 },

    ...Object.fromEntries(
      Object.entries(PeachFishing.species).map(([id, { name, sell }]) => [id, { name, sell }]),
    ),
    bread: { name: '蜂蜜面包', buy: 8, sell: 5 },
    roll: { name: '奶油卷', buy: 12, sell: 7 },
    pie: { name: '桃子派', buy: 20, sell: 12 },
    daisy: { name: '雏菊', buy: 6, sell: 4 },
    rose: { name: '粉蔷薇', buy: 14, sell: 8 },
    hyacinth: { name: '风信子', buy: 18, sell: 11 },
  };
  for (const [id, c] of Object.entries(crops)) {
    grades.forEach((grade, rank) => {
      goods[item(id, rank)] = {
        name: rank ? grade + ' ' + c.name : c.name,
        sell: Math.round(c.sell * (1 + rank * 0.25)),
        base: id,
        rank,
      };
    });
    goods[id + 'Seed'] = { name: c.name + '种子', crop: id, buy: c.cost, sell: c.cost / 2 };
  }
  // A finished product keeps its ingredient's star premium. Each station
  // holds one batch, even across midnight, room eviction and save reloads.
  const metals = {
    copper: { name: '铜矿', sell: 5, colors: [0xffa15b, 0xf58442, 0xffcc85, 0xcf5525] },
    iron: { name: '铁矿', sell: 8, colors: [0x7d9fc0, 0x7492ae, 0xc3d9eb, 0x435e84] },
    tin: { name: '锡矿', sell: 10, colors: [0x9fead7, 0xadf5f4, 0x6fbdc5, 0xeee8ff] },
    silverOre: { name: '银矿', sell: 16, colors: [0xdceaff, 0xbccae8, 0xffffff, 0x969bb7] },
    goldOre: { name: '金矿', sell: 26, colors: [0xffce31, 0xf4ad14, 0xfff5a4, 0xff8511] },
    amethyst: { name: '紫晶', sell: 42, colors: [0xce83ff, 0x9853de, 0xffceff, 0x6333ae] },
  };
  Object.assign(goods, metals);
  // The first six bits are the original cavern and the two open-air nodes.
  // Each deeper level adds four bits to the same daily mask (26 bits total).
  const strata = [
    ['copper', 'iron', 'copper', 'tin'],
    ['iron', 'copper', 'silverOre', 'tin'],
    ['tin', 'silverOre', 'iron', 'silverOre'],
    ['silverOre', 'tin', 'goldOre', 'silverOre'],
    ['goldOre', 'silverOre', 'iron', 'goldOre'],
    ['amethyst', 'goldOre', 'silverOre', 'amethyst'],
  ];
  const veins = [...strata[0], 'iron', 'tin', ...strata.slice(1).flat()];
  const veinIndex = (level, i) => (level === 1 ? i : 2 + 4 * (level - 1) + i);
  const stations = {
    cellar: { name: '酿酒桶', verb: '酿酒', fee: 125, need: { copper: 3, iron: 2 }, duration: 180 },
    press: { name: '罐头机', verb: '装罐', fee: 80, need: { iron: 1, tin: 2 }, duration: 90 },
    stove: { name: '料理灶', verb: '烹饪', fee: 55, need: { copper: 2, iron: 1 }, duration: 45 },
  };
  const recipes = {};
  for (const [station, raw, key, name, gain, tint] of [
    ['cellar', 'strawberry', 'berryWine', '草莓酒', 36, '#d14d6a'],
    ['cellar', 'corn', 'cornWine', '玉米酒', 42, '#ebb346'],
    ['cellar', 'tomato', 'redWine', '番茄酒', 34, '#af373c'],
    ['press', 'turnip', 'pickles', '酸萝卜罐头', 11, '#eac977'],
    ['press', 'carrot', 'sweetRoot', '胡萝卜罐头', 16, '#fa993e'],
    ['press', 'tomato', 'tomatoTin', '番茄罐头', 21, '#d65136'],
    ['press', 'strawberry', 'berryJam', '草莓果酱', 20, '#cd4257'],
    ['press', 'pumpkin', 'squashTin', '南瓜罐头', 28, '#efa332'],
    ['stove', 'egg', 'omelet', '煎蛋卷', 11, '#ffbe42'],
    ['stove', 'milk', 'pudding', '牛奶布丁', 12, '#ffe8b3'],
    ['stove', 'truffle', 'roast', '烤松露', 18, '#845038'],
    ['stove', 'pumpkin', 'soup', '南瓜浓汤', 20, '#ec9027'],
    ['stove', 'corn', 'roastCorn', '烤玉米', 16, '#ffce54'],
    ['stove', 'dace', 'grill', '香煎银溪鱼', 8, '#e6b071'],
    ['stove', 'carp', 'stew', '金鲫汤', 10, '#efaa58'],
    ['stove', 'trout', 'fillet', '桃花鳟排', 13, '#e58360'],
  ]) {
    for (let rank = 0; rank < (crops[raw] ? 3 : 1); rank++) {
      const input = item(raw, rank),
        output = item(key, rank);
      recipes[output] = { station, input, tint };
      goods[output] = { name: (rank ? grades[rank] + ' ' : '') + name, sell: goods[input].sell + gain, rank };
    }
  }
  const minute = (w) => (w.day - 1) * 1440 + Math.floor(w.minutes);
  // Level one is the original copper can or installed machine. Older saves omit level.
  const handTools = { can: '水壶', hoe: '锄头', pick: '矿镐', rod: '鱼竿' };
  const finishes = ['普通', '铜', '银', '金', '紫晶'];
  const ranges = ['单格', '横排 3 格', '十字 5 格', '方形 3 × 3', '整块田 · 快速'];
  const upgrades = {
    can: [
      null, // The first copper can retains its original optional copper supplement.
      [160, { silverOre: 3, tin: 2 }],
      [290, { goldOre: 3, silverOre: 3 }],
      [480, { amethyst: 3, goldOre: 4 }],
    ],
    hoe: [
      [85, { copper: 2, iron: 1 }],
      [145, { silverOre: 3, iron: 2 }],
      [250, { goldOre: 2, silverOre: 3 }],
      [420, { amethyst: 3, goldOre: 3 }],
    ],
    rod: [
      [90, { copper: 2, tin: 1 }],
      [160, { silverOre: 3, iron: 2 }],
      [285, { goldOre: 3, silverOre: 2 }],
      [475, { amethyst: 3, goldOre: 3 }],
    ],
    pick: [
      [110, { copper: 2, iron: 2 }],
      [205, { silverOre: 4, iron: 2 }],
      [350, { goldOre: 4, silverOre: 3 }],
      [570, { amethyst: 4, goldOre: 4 }],
    ],
    cellar: [
      [stations.cellar.fee, stations.cellar.need],
      [185, { silverOre: 4, copper: 2 }],
      [315, { goldOre: 3, silverOre: 4 }],
      [510, { amethyst: 4, goldOre: 3 }],
    ],
    press: [
      [stations.press.fee, stations.press.need],
      [140, { silverOre: 3, tin: 2 }],
      [245, { goldOre: 3, silverOre: 2 }],
      [405, { amethyst: 3, goldOre: 3 }],
    ],
    stove: [
      [stations.stove.fee, stations.stove.need],
      [115, { silverOre: 2, iron: 2 }],
      [215, { goldOre: 2, silverOre: 2 }],
      [355, { amethyst: 2, goldOre: 3 }],
    ],
  };
  function levelOf(w, id) {
    if (Object.hasOwn(stations, id)) {
      const job = w.works[id];
      return job ? (job.level ?? 1) : 0;
    }
    return w.tools[id] ?? (id === 'can' && w.tools.canDay ? 1 : 0);
  }
  function restoreTools(data, day) {
    const canDay =
      Number.isSafeInteger(data?.canDay) && data.canDay > 0 && data.canDay <= day ? data.canDay : 0;
    const tools = { canDay, wide: !!canDay && data.wide !== false };
    for (const id of Object.keys(handTools)) {
      const level = data?.[id];
      if (id === 'can' && !canDay) continue;
      if (Number.isInteger(level) && level > 0 && level <= upgrades[id].length) tools[id] = level;
    }
    if (tools.hoe && data.hoeSingle === true) tools.hoeSingle = true;
    return tools;
  }
  const pickInterval = (level) => (level ? 6 - level : 0);
  function specs(id, level) {
    return { capacity: 6 + 3 * level, duration: (stations[id].duration * (6 - level)) / 5 };
  }
  function upgrade(w, id, from) {
    if (!Object.hasOwn(upgrades, id) || !Number.isInteger(from) || from !== levelOf(w, id)) return null;
    const plan = upgrades[id][from];
    if (!plan) return null;
    const [fee, need] = plan;
    if (w.coins < fee) return null;
    const bag = { ...w.bag };
    for (const [key, n] of Object.entries(need)) {
      if (!(bag[key] >= n)) return null;
      bag[key] -= n;
    }
    const next = { ...w, bag, coins: w.coins - fee };
    if (Object.hasOwn(handTools, id)) next.tools = { ...w.tools, [id]: from + 1 };
    else next.works = { ...w.works, [id]: { ...w.works[id], ...(from ? { level: from + 1 } : {}) } };
    return next;
  }
  function craft(w, id) {
    return Object.hasOwn(stations, id) ? upgrade(w, id, 0) : null;
  }
  function idle(job) {
    return job.level ? { level: job.level } : {};
  }
  function restoreWorks(data, now) {
    const result = {};
    for (const id of Object.keys(stations)) {
      const job = data?.[id];
      if (!job || typeof job !== 'object' || Array.isArray(job)) continue;
      const level =
        Number.isInteger(job.level) && job.level > 1 && job.level <= upgrades[id].length ? job.level : 1;
      const installed = (result[id] = level > 1 ? { level } : {});
      // Keep the original batch speed, even if the machine was upgraded while busy.
      const batch = Number.isInteger(job.batch) && job.batch > 0 && job.batch <= level ? job.batch : 1;
      const { capacity, duration } = specs(id, batch);
      if (
        typeof job.output === 'string' &&
        recipes[job.output]?.station === id &&
        Number.isSafeInteger(job.count) &&
        job.count >= 1 &&
        job.count <= capacity &&
        Number.isSafeInteger(job.end) &&
        job.end >= 0 &&
        job.end <= now + duration
      )
        Object.assign(
          installed,
          { output: job.output, count: job.count, end: job.end },
          batch > 1 ? { batch } : {},
        );
    }
    return result;
  }
  function processBatch(w, id, output, count) {
    if (!Object.hasOwn(stations, id) || !w.works[id] || w.works[id].output || recipes[output]?.station !== id)
      return null;
    const { input } = recipes[output];
    const level = levelOf(w, id),
      { duration, capacity } = specs(id, level);
    if (!Number.isInteger(count) || count < 1 || count > capacity || !(w.bag[input] >= count)) return null;
    return {
      ...w,
      bag: { ...w.bag, [input]: w.bag[input] - count },
      works: {
        ...w.works,
        [id]: {
          ...idle(w.works[id]),
          ...(level > 1 ? { batch: level } : {}),
          output,
          count,
          end: minute(w) + duration,
        },
      },
    };
  }
  function collectBatch(w, id) {
    const job = w.works[id];
    if (!job?.output || minute(w) < job.end) return null;
    const total = w.bag[job.output] + job.count;
    if (!Number.isSafeInteger(total)) return null;
    return { ...w, bag: { ...w.bag, [job.output]: total }, works: { ...w.works, [id]: idle(job) } };
  }
  function ship(w, cart) {
    if (!cart.size) return null;
    const bag = { ...w.bag };
    let coins = w.coins;
    for (const [id, n] of cart) {
      if (!Object.hasOwn(goods, id) || !Number.isSafeInteger(n) || n <= 0 || !(bag[id] >= n)) return null;
      coins += goods[id].sell * n;
      if (!Number.isSafeInteger(coins)) return null;
      bag[id] -= n;
    }
    return { ...w, bag, coins };
  }
  const stores = {
    seedshop: {
      name: '谷雨种子店',
      keeper: '桂小太郎',
      stock: seeds,
      hello: ['银时，今年打算种几亩？', '銀時、今年はどれだけ植えるつもりだ？'],
      lines: [
        [
          '伊丽莎白把种子按个头排了三天。',
          'エリザベスが三日かけて、種を背の順に並べた。',
          '你这儿的种子还要出操？',
          'お前んとこの種は朝礼でもあんのか？',
        ],
        [
          '银时，给你留了块试验田。',
          '銀時、お前のために試験用の畑を確保したぞ。',
          '假发，那是我家院子。',
          'ヅラ、それうちの庭だぞ。',
        ],
        [
          '萝卜先扎根，人也一样。',
          '大根も人も、まずは根を張ることだ。',
          '先给我个不用交房租的盆。',
          'まず家賃のいらねえ鉢をくれ。',
        ],
      ],
      orders: [
        ['carrot', 2, 56, '胡萝卜脆片', '想烤些脆片，招待来挑种子的客人。'],
        ['tomato', 2, 94, '番茄留种', '挑两颗红透的番茄，留作来年的种子。'],
        ['corn', 1, 72, '甜玉米试吃', '玉米蒸熟了，香气能飘到桥那边。'],
        ['pumpkin', 1, 102, '金秋样品', '想在窗台上摆一颗金灿灿的南瓜。'],
        ['strawberry', 2, 80, '草莓糖浆', '挑两颗草莓，熬一罐酸甜的糖浆。'],
        ['turnip', 3, 38, '清脆小菜', '清早拔的萝卜，最适合腌小菜。'],
      ],
    },
    bakery: {
      name: '麦香面包房',
      keeper: '志村妙',
      stock: ['bread', 'roll', 'pie'],
      orders: [
        ['turnip', 2, 28, '试炉的萝卜面包', '想试一炉咸面包，得用两棵脆萝卜。'],
        ['daisy', 3, 25, '窗台上的春天', '窗边的小瓶空了，插上雏菊正好。'],
        ['rose', 1, 21, '生日的花', '客人想给生日蛋糕配一枝粉蔷薇。'],
        ['hyacinth', 1, 26, '留给老朋友', '想送老朋友一枝风信子，配刚烤好的派。'],
      ],
      hello: ['阿银，今天的面包要加煎蛋吗？', '銀さん、今日はパンに卵焼きもつけますか？'],
      lines: [
        [
          '新酵母可厉害了，面团自己把烤箱门顶开了。',
          '新しい酵母、すごいのよ。生地が自分で窯の扉を開けたの。',
          '阿妙，它是不是想逃？',
          'お妙さん、それ逃げようとしてない？',
        ],
        [
          '新八，你的爪印怎么跑到面包上去了？',
          '新ちゃん、どうしてパンに足跡がついてるの？',
          '那是他的验收章。',
          '検品済みのハンコだ。',
        ],
        [
          '门口那位先生今天又买了十袋面粉。',
          '店の前の方、今日も小麦粉を十袋買ってくれたわ。',
          '近藤家快能滑雪了。',
          '近藤んち、もうスキーできるな。',
        ],
      ],
    },
    florist: {
      name: '春芽花舍',
      keeper: '猿飞菖蒲',
      stock: ['daisy', 'rose', 'hyacinth'],
      orders: [
        ['bread', 1, 14, '迟到的早餐', '一早忙着扎花束，忘了吃早饭。'],
        ['turnip', 3, 42, '萝卜留种', '想留几棵萝卜，等它们开出小白花。'],
        ['roll', 2, 34, '桥边的野餐', '约了朋友在桥边野餐，带两个奶油卷吧。'],
        ['pie', 1, 29, '花舍茶会', '下午有客人来喝茶，还差一份桃子派。'],
      ],
      hello: ['阿银！连花都朝这边转了！', '銀さん！　花までこっちを向いたわ！'],
      lines: [
        [
          '我摘下眼镜挑了半天，才发现那束花是你的头。',
          '眼鏡を外して花を選んでたら、それ銀さんの頭だったの。',
          '先把剪刀放下。',
          'とりあえずハサミ置こうか。',
        ],
        [
          '忍者送花，绝不会惊动收花的人。',
          '忍びの花配達は、相手に気づかれないの。',
          '所以我家屋梁上才有花瓶？',
          'だからうちの梁に花瓶があるのか？',
        ],
        [
          '神乐，别咬花束上的丝带！',
          '神楽ちゃん、リボンをかじらないで！',
          '算上丝带的钱吧。',
          'リボン代もつけといて。',
        ],
      ],
    },
    woodshop: {
      name: '松果木工坊',
      keeper: '坂本辰马',
      stock: ['cup', 'duck'],
      hello: ['啊哈哈哈！金时，想造艘船吗？', 'あっはっは！　金時、船でも造るかのう？'],
      lines: [
        [
          '我给鸡舍画了张图。船帆用红的怎么样？',
          '鶏小屋の図面じゃ。帆は赤でええかのう？',
          '辰马，鸡舍不出海。',
          '辰馬、鶏小屋は海に出ねえぞ。',
        ],
        [
          '海上风浪大，还是这儿的木头稳当。',
          '海は揺れるが、ここの木はしっかりしちょる。',
          '那你怎么还晕船？',
          'じゃあ、なんでまだ船酔いしてんだ？',
        ],
        [
          '木鸭子要是卖得好，就组支船队！',
          '木のアヒルが売れたら船団を組むぜよ！',
          '先在洗脸盆里试航。',
          'まず洗面器で試運転な。',
        ],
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
      keeper: '登势',
      stock: ['tea', 'cake'],
      hello: ['阿银，茶还热着。账本也在。', '銀ちゃん、お茶は熱いよ。帳面もあるからね。'],
      lines: [
        [
          '昨天欠的茶钱，今天先拿个笑话抵吧。',
          '昨日のお茶代、今日は面白い話でまけてやるよ。',
          '我们仨终于有工作了。',
          '俺たち、就職しました。',
        ],
        [
          '你不在的时候，神乐帮我看了会儿店。',
          'あんたの留守に神楽が店番してくれてね。',
          '团子还剩几个？',
          '団子、いくつ残ってる？',
        ],
        [
          '有空带新八来，我给他缝了块擦眼镜的布。',
          '今度新八も連れといで。眼鏡拭きを縫ったよ。',
          '婆婆，给我也留块擦汗的。',
          'ばあさん、俺にも汗拭き頼むわ。',
        ],
      ],
      orders: [
        ['milk', 1, 23, '鲜奶煮茶', '来一份鲜奶，今天试试奶茶。'],
        ['cup', 1, 22, '新客的茶杯', '请坂本辰马挑一只顺手的榉木杯。'],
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
    if (buy && goods[id].crop && !canSow(goods[id].crop, wallet.day ?? 1)) return null;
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
    const choices = shop === 'seedshop' ? orders.filter(([id]) => canSow(id, wallet.day)) : orders;
    const [id, count, baseReward, title, story] = choices[(wallet.day - 1) % choices.length];
    const done = wallet.deliveries?.[shop] === wallet.day;
    // Pay the full quality premium. Spend ordinary produce before higher grades.
    const variants = crops[id] ? grades.map((_, rank) => item(id, rank)) : [id];
    let owned = 0,
      remaining = count,
      reward = baseReward;
    const used = [];
    for (const key of variants) {
      const have = wallet.bag[key] ?? 0,
        take = Math.min(have, remaining);
      owned += have;
      if (!take) continue;
      used.push([key, take]);
      remaining -= take;
      reward += take * (goods[key].sell - goods[id].sell);
    }
    return { id, count, reward, title, story, keeper, done, owned, used, available: !done && !remaining };
  }
  function deliver(wallet, shop) {
    const order = orderFor(wallet, shop);
    if (!order?.available) return null;
    const { used, reward } = order;
    const bag = { ...wallet.bag };
    for (const [key, n] of used) bag[key] -= n;
    const coins = wallet.coins + reward;
    if (!Number.isSafeInteger(coins)) return null;
    return {
      ...wallet,
      coins,
      bag,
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
      tools: { ...wallet.tools, canDay: wallet.day, wide: true },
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
  function fishIcon(body, fin, pattern, shape = 0) {
    const outlines = [
      'M6 16Q15 3 27 13L31 16Q26 25 15 23Q9 22 6 16Z',
      'M6 16Q18 7 28 14L31 16Q23 23 6 17Z',
      'M6 16Q14 -1 27 12L30 16Q18 34 6 16Z',
    ];
    return (
      '<path fill="' +
      fin +
      '" d="M9 15L2 9L3 16L2 23L10 18M13 11L15 5L22 10M13 21L10 26L20 22"/>' +
      '<path fill="' +
      body +
      '" d="' +
      outlines[shape] +
      '"/>' +
      (shape === 1
        ? '<path fill="none" stroke="#fff4d9" d="M13 17Q18 20 26 17"/>'
        : '<path fill="#fff4d9" stroke="none" d="M9 18Q16 21 29 16Q21 27 9 18Z"/>') +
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
  drawings.rod =
    '<path d="M5 27Q15 6 26 4L20 10L7 29Z" fill="#b37534"/><path d="M26 4V22Q25 29 21 24L21 22" fill="none"/><circle cx="12" cy="22" r="4" fill="#ffc460"/><path d="M24 17h4v4h-4Z" fill="#ef6649"/>';
  const markings = [
    '<path d="M11 14l2 3m2-5 2 4" stroke="#644531" opacity=".6" stroke-width="2"/>',
    '<path d="M11 16Q15 13 20 15" fill="none" stroke="#fdf2b2" stroke-width="2"/>',
    '<path d="M11 16h1m3-4h1m1 5h1" stroke="#694534" stroke-width="2"/>',
  ];
  PeachFishing.ids.forEach((id, i) => {
    const f = PeachFishing.species[id],
      body = '#' + f.colour.toString(16).padStart(6, '0');
    const shape = ['eel', 'loach', 'minnow', 'amethystFish', 'ayu', 'ricefish', 'chub'].includes(id)
      ? 1
      : ['lotus', 'bream', 'amber', 'pearl', 'star'].includes(id)
        ? 2
        : 0;
    drawings[id] ??= fishIcon(body, f.rare ? '#f8bd4a' : body, markings[i % 3], shape);
  });
  drawings.carrot =
    '<path fill="#70aa38" d="M18 10Q11 0 19 2L21 8Q24 -2 28 4L24 9Q33 6 30 13L21 15Z"/><path fill="#fa8c25" d="M3 29Q9 4 17 8Q27 10 24 18Q17 25 3 29Z"/><path stroke="#ba5119" d="M11 12l4 4m3 4l2 1M7 21l3 2"/>';
  drawings.tomato =
    '<path fill="#e94e32" d="M16 8C32 3 36 29 16 29C-3 29 -1 4 16 8Z"/><path fill="#6b9b35" d="M15 6L16 2L19 2L18 7L26 8L20 10L21 14L15 11L9 14L12 9L6 7Z"/><path stroke="#ffbb86" stroke-width="3" d="M7 17L8 15"/>';
  drawings.corn =
    '<path fill="#ffcd46" d="M8 26C3 17 17 -3 24 3Q32 10 15 28Z"/><path fill="none" stroke="#d27a28" d="M15 9L25 15M12 14L20 19M22 6L12 21"/><path fill="#86b945" d="M8 30L2 13Q10 15 10 24Q15 15 29 15L14 29Z"/>';
  drawings.pumpkin =
    '<path fill="#658a39" d="M14 12L13 3L18 2L17 12Z"/><ellipse fill="#e37b1e" cx="16" cy="18" rx="14" ry="10"/><ellipse fill="#fb9127" cx="16" cy="18" rx="10" ry="10"/><ellipse fill="#ffb633" cx="16" cy="18" rx="5" ry="10"/>';
  drawings.strawberry =
    '<path fill="#ee3b55" d="M16 30C11 30 -4 7 10 6L16 8L22 6C36 7 21 30 16 30Z"/><path fill="#7dae3f" d="M16 6L13 2H18L18 6L28 5L21 10L21 14L16 11L10 14L11 10L4 5Z"/><path stroke="#ffed90" stroke-width="2" d="M11 17v1m5-3v1m5 1v1m-5 4v1"/>';
  for (const id of seeds)
    drawings[id] =
      '<path fill="#e6bf7b" d="M4 2H28V30H4Z"/><path fill="#fff0c3" d="M5 7H27V26H5Z"/><path fill="#699253" d="M4 2H28V6H4Z"/><g transform="translate(6 6) scale(.64)">' +
      drawings[goods[id].crop] +
      '</g>';
  for (const id of Object.keys(metals).filter((id) => id !== 'copper')) {
    const c = metals[id].colors.map((v) => '#' + v.toString(16).padStart(6, '0'));
    drawings[id] =
      '<path fill="' +
      c[1] +
      '" d="M2 22L6 11L14 3L25 7L30 19L22 28L10 29Z"/><path fill="' +
      c[2] +
      '" d="M6 11L14 3L25 7L18 14Z"/><path fill="' +
      c[3] +
      '" d="M18 14L30 19L22 28L10 29Z"/><path stroke="white" d="M10 12L13 7L17 6"/>';
  }
  for (const [key, { station, tint, input }] of Object.entries(recipes)) {
    const food = drawings[goods[input].base ?? input];
    drawings[key] =
      station === 'cellar'
        ? '<path fill="' +
          tint +
          '" d="M12 3H20V10Q25 13 25 17V28Q16 31 7 28V17Q7 13 12 10Z"/><path fill="#c18b41" d="M11 2H21V6H11Z"/><path fill="#fff1cb" d="M7 16H25V25H7Z"/><g transform="translate(11 16) scale(.3)">' +
          food +
          '</g>'
        : station === 'press'
          ? '<rect x="4" y="6" width="24" height="23" rx="5" fill="' +
            tint +
            '"/><rect x="4" y="3" width="24" height="6" rx="2" fill="#e8b467"/><circle cx="16" cy="18" r="8" fill="#ffefcb"/><g transform="translate(10 12) scale(.38)">' +
            food +
            '</g>'
          : '<path d="M2 15Q4 30 16 29Q28 30 30 15Z" fill="#91c4bb"/><ellipse cx="16" cy="15" rx="14" ry="6" fill="' +
            tint +
            '"/><path d="M9 8Q12 6 9 3M18 7Q15 4 19 1M12 15L16 13M19 16L22 15" fill="none" stroke-width="2"/>';
  }
  drawings.hoe =
    '<path fill="#b8723a" d="M3 27L22 5L25 8L7 30Z"/><path fill="#76919a" d="M16 6L23 3L30 13L22 20L18 16L21 12Z"/><path fill="#d0e5ed" d="M20 18L28 11L30 14L22 21Z"/>';
  drawings.pick =
    '<path fill="#b8723a" d="M2 27L23 4L27 8L6 30Z"/><path fill="#76919a" d="M5 3Q29 2 29 27L21 15L16 11Z"/><path fill="#ebbc65" d="M14 10L20 5L26 11L20 17Z"/>';
  drawings.cellar =
    '<path fill="#bd7542" d="M6 5Q16 1 26 5Q31 16 26 28Q16 31 6 28Q1 16 6 5Z"/><path fill="#634535" d="M5 8H27V11H5ZM5 21H27V24H5Z"/><circle cx="16" cy="17" r="4" fill="#ffda79"/>';
  drawings.press =
    '<path fill="#509487" d="M4 3H28V9H10V25H28V29H4Z"/><path fill="#f1c46d" d="M18 9H22V14H18ZM13 14H27V17H13Z"/><path fill="#da703c" d="M14 18H26V25H14Z"/>';
  drawings.stove =
    '<path fill="#c46e4a" d="M4 13H28V29H4Z"/><path fill="#473438" d="M9 28V22Q16 14 23 22V28Z"/><path fill="#ffb032" d="M12 28L16 20L20 28Z"/><path fill="#639296" d="M6 6H26L23 13H9Z"/><path fill="#f0b750" d="M4 6Q16 -1 28 6Z"/>';
  const icon = (id) =>
    '<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" stroke="#6a3921" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.25">' +
    drawings[goods[id]?.base ?? id] +
    (goods[id]?.rank
      ? '<path fill="' +
        (goods[id].rank === 2 ? '#ffc326' : '#d5e8fa') +
        '" d="M24 15L26 20L32 21L28 25L29 31L24 28L19 31L20 25L16 21L22 20Z"/>'
      : '') +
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
    getPlots,
  }) {
    const $ = (id) => document.getElementById(id),
      dialog = $('market'),
      stock = $('stock'),
      receipt = $('receipt'),
      trade = $('trade');
    const tabs = [...dialog.querySelectorAll('button[data-page]')];
    let person, store, mode, chosen, quantity;
    let stationId,
      device = 'can',
      screen = 0;
    const cart = new Map();
    function node(tag, cls, html = '') {
      const e = document.createElement(tag);
      e.className = cls;
      e.innerHTML = html;
      return e;
    }
    function actionBtn(title, fn, disabled = false, cls = 'perform') {
      const b = node('button', cls, title);
      b.disabled = disabled;
      b.onclick = () => {
        if (!b.disabled && dialog.open && b.isConnected !== false) fn();
      };
      return b;
    }
    function chooseTab(labels, index, set) {
      const menu = node('div', 'plotsMenu');
      labels.forEach((name, i) => {
        const btn = actionBtn(
          name,
          () => {
            set(i);
            draw();
            stock.scrollTop = 0;
          },
          false,
          '',
        );
        btn.setAttribute('aria-pressed', String(i === index));
        btn.dataset.panel = i;
        menu.append(btn);
      });
      stock.append(menu);
    }
    function submit(next, text) {
      if (!next) return;
      if (!commit(next)) {
        receipt.textContent = '未能存档，已取消';
        return;
      }
      if (mode === 'workshop') window.peachMusic?.effect('forge');
      draw();
      receipt.textContent = text;
    }
    function showDispatch() {
      const w = wallet();
      const items = ids.filter((id) => w.bag[id]);
      if (!items.length) {
        stock.textContent = '背包空空';
        return;
      }
      const pay = $('dispatch');
      pay.hidden = false;
      function refresh() {
        let total = 0,
          n = 0;
        for (const [id, qty] of cart) {
          total += goods[id].sell * qty;
          n += qty;
        }
        pay.disabled = !n;
        pay.textContent = n ? '出货 ' + n + ' 份　＋' + total + ' G' : '出货';
        pay.onclick = () => {
          if (mode !== 'dispatch' || !dialog.open || !n) return;
          const next = ship(wallet(), cart);
          if (!next || !commit(next)) {
            receipt.textContent = '出货失败，物品已保留';
            return;
          }
          cart.clear();
          draw();
          receipt.textContent = '已售 ' + n + ' 份　＋' + total + ' G';
        };
      }
      for (const id of items) {
        const row = node('div', 'cargo');
        row.dataset.item = id;
        const label = goods[id].name;
        let n = cart.get(id) || 0;
        const set = (qty) => {
          n = Math.max(0, Math.min(w.bag[id], qty));
          if (n) cart.set(id, n);
          else cart.delete(id);
          amount.textContent = n;
          less.disabled = !n;
          more.disabled = n === w.bag[id];
          all.setAttribute('aria-pressed', String(n === w.bag[id]));
          row.dataset.selected = n ? 'yes' : 'no';
          refresh();
        };
        const all = actionBtn(
          icon(id) + '<span>' + label + '<small>' + goods[id].sell + ' G　× ' + w.bag[id] + '</small></span>',
          () => set(n === w.bag[id] ? 0 : w.bag[id]),
          false,
          'loadAll',
        );
        const less = actionBtn('−', () => set(n - 1), false, 'unit'),
          more = actionBtn('＋', () => set(n + 1), false, 'unit'),
          amount = node('b', 'qty');
        all.setAttribute('aria-label', label + ' 全部');
        less.setAttribute('aria-label', '减少' + label);
        more.setAttribute('aria-label', '增加' + label);
        row.append(all, less, amount, more);
        stock.append(row);
        set(n);
      }
    }
    const screenTime = (w) =>
      stamp(w.day) +
      '　' +
      String(Math.floor(w.minutes / 60)).padStart(2, '0') +
      ':' +
      String(Math.floor(w.minutes % 60)).padStart(2, '0');
    function showComputer() {
      const w = wallet();
      const products = ['egg', 'milk', 'truffle'];
      chooseTab(['耕地', '畜棚', '鱼塘'], screen, (i) => (screen = i));
      const summary = node('div', 'readings');
      $('clerk').textContent = screenTime(w);
      const cells = (pairs) => {
        for (const [name, v] of pairs)
          summary.append(node('div', '', '<b>' + v + '</b><small>' + name + '</small>'));
        stock.append(summary);
      };
      const line = (id, title, info, value) =>
        stock.append(
          node(
            'div',
            'telemetry',
            icon(id) + '<span>' + title + '<small>' + info + '</small></span><b>' + value + '</b>',
          ),
        );
      if (screen === 0) {
        const field = getPlots().filter((q) => q.open);
        const states = [0, 0, 0, 0],
          groups = new Map();
        for (const q of field) {
          states[q.state]++;
          if (!q.crop) continue;
          if (!groups.has(q.crop)) groups.set(q.crop, [0, 0, 0, 0]);
          groups.get(q.crop)[q.state]++;
        }
        cells(['空地', '待浇', '已浇', '成熟'].map((name, i) => [name, states[i]]));
        for (const [id, a] of groups)
          line(id, crops[id].name, '待浇 ' + a[1] + '　已浇 ' + a[2], '成熟 ' + a[3]);
        if (!groups.size) stock.append(node('div', 'muted', '已开垦 ' + field.length + ' 格'));
      } else if (screen === 1) {
        let total = 0,
          hungry = 0,
          ready = 0;
        const rows = PeachEstate.kinds.map((kind, k) => {
          const pen = w.estate.pens[k];
          let unfed = 0,
            produce = 0;
          for (const i of kind.slots.slice(0, pen.size)) {
            const a = k ? w.yard.herd[i] : w.flock.birds[i];
            if ((k ? a.last : a.lastCare) !== w.day) unfed++;
            produce += k ? Number(!!a.ready) : a.eggs;
          }
          total += pen.size;
          hungry += unfed;
          ready += produce;
          return [
            products[k],
            kind.name,
            pen.level
              ? pen.size + '/' + 2 * pen.level + ' 栏　待喂 ' + unfed + (pen.due ? '　孕育中' : '')
              : '未建',
            pen.level ? '待收 ' + produce : '—',
          ];
        });
        cells([
          ['动物', total],
          ['待喂', hungry],
          ['待收', ready],
        ]);
        rows.forEach((r) => line(...r));
      } else {
        const school = w.yard.school;
        const hungry = (f) => f.fed !== w.day && f.age < 2,
          ready = (f) => f.age === 2;
        cells([
          ['在塘', school.length],
          ['待喂', school.filter(hungry).length],
          ['可收', school.filter(ready).length],
        ]);
        for (const id of PeachFishing.ids) {
          const fish = school.filter((f) => f.id === id);
          if (!fish.length) continue;
          line(
            id,
            goods[id].name,
            fish.length + ' 尾　待喂 ' + fish.filter(hungry).length,
            '可收 ' + fish.filter(ready).length,
          );
        }
      }
    }
    const requirements = (s, w) =>
      Object.entries(s.need)
        .map(
          ([metal, n]) =>
            '<span class="' +
            (w.bag[metal] < n ? 'short' : '') +
            '">' +
            icon(metal) +
            goods[metal].name +
            ' ' +
            w.bag[metal] +
            '/' +
            n +
            '</span>',
        )
        .join('');
    function effect(id, level) {
      if (id === 'rod') return '稀有鱼 ' + PeachFishing.chance(level) + '%';
      if (id === 'pick') return level ? '每采 ' + pickInterval(level) + ' 次 · 同矿 +1' : '每次 1 块';
      if (Object.hasOwn(handTools, id)) return ranges[level] + (id === 'can' ? '浇水' : '播种');
      if (!level) return '未安装';
      const { capacity, duration } = specs(id, level);
      return capacity + ' 份 · ' + duration + ' 分钟';
    }
    function showForge() {
      const w = wallet(),
        id = device,
        keys = Object.keys(upgrades);
      const title = (k) => handTools[k] ?? stations[k].name;
      chooseTab(
        keys.map((k) => icon(k) + '<span>' + title(k) + '</span>'),
        keys.indexOf(id),
        (i) => (device = keys[i]),
      );
      const level = levelOf(w, id);
      const supplement = id === 'can' && !level ? canQuote(w) : null;
      const plan = supplement ? [supplement.cost, { copper: 3 }] : upgrades[id][level];
      const target = plan ? level + 1 : level;
      const stage = (n) => (n === 0 && stations[id] ? '未安装' : finishes[n]);
      const from = level ? effect(id, level) : stations[id] ? '' : effect(id, 0);
      const header = node(
        'div',
        'forgeTitle',
        '<b>' +
          stage(level) +
          '</b>' +
          (plan ? '<span>→</span><b data-tier="' + target + '">' + stage(target) + '</b>' : ''),
      );
      stock.append(
        header,
        node(
          'div',
          'forgeEffect',
          (plan && from ? '<small>' + from + '</small><span>→</span>' : '') +
            '<strong>' +
            effect(id, target) +
            '</strong>',
        ),
      );
      if (!plan) {
        receipt.textContent = '已满级';
        return;
      }
      const [fee, need] = plan;
      stock.append(node('div', 'metals', requirements({ need }, w)));
      const apply = (state) => (supplement ? forgeCan(state, fee) : upgrade(state, id, level));
      const make = actionBtn(
        (supplement
          ? (supplement.missing ? '补料并打造' : '确认打造') + ' · '
          : level
            ? '升级　'
            : '打造　') +
          fee +
          ' G',
        () => {
          if (device !== id || mode !== 'workshop') return;
          const next = apply(wallet());
          if (!next) return;
          submit(next, finishes[target] + title(id) + (next.works[id]?.output ? ' · 下批生效' : ' · 已完成'));
        },
        !apply(w),
      );
      make.dataset[level ? 'upgrade' : 'craft'] = id;
      stock.append(make);
      if (supplement?.missing) receipt.textContent = '含补料 ' + supplement.missing * 20 + ' G';
      if (w.coins < fee)
        receipt.textContent += (receipt.textContent ? ' · ' : '') + '还差 ' + (fee - w.coins) + ' G';
      else if (w.works[id]?.output) receipt.textContent = '下批生效';
    }
    function showStation() {
      const id = stationId,
        w = wallet(),
        s = stations[id],
        job = w.works[id];
      if (!job) {
        stock.append(
          node('div', 'schematic', icon(id) + '<b>未安装</b>'),
          node('div', 'metals', requirements(s, w)),
        );
        receipt.textContent = '铁匠铺 · 高杉晋助　' + s.fee + ' G';
        return;
      }
      if (job.output) {
        const remaining = job.end - minute(w);
        stock.append(
          node(
            'div',
            'schematic',
            icon(job.output) + '<b>' + goods[job.output].name + ' × ' + job.count + '</b>',
          ),
        );
        if (remaining > 0) {
          stock.append(
            node(
              'div',
              'meter',
              '<i style="width:' + 100 * (1 - remaining / specs(id, job.batch ?? 1).duration) + '%"></i>',
            ),
          );
          receipt.textContent = '剩余 ' + remaining + ' 分钟';
        } else {
          const btn = actionBtn('收取', () =>
            submit(collectBatch(wallet(), id), goods[job.output].name + ' ＋' + job.count),
          );
          btn.dataset.collect = id;
          stock.append(btn);
        }
        return;
      }
      const available = Object.keys(recipes).filter(
        (k) => recipes[k].station === id && w.bag[recipes[k].input] > 0,
      );
      if (!available.length) {
        const outputs = Object.keys(recipes).filter((k) => recipes[k].station === id && !goods[k].rank);
        for (const key of outputs)
          stock.append(
            node(
              'div',
              'telemetry',
              icon(recipes[key].input) +
                '<span>' +
                goods[recipes[key].input].name +
                '</span><b>' +
                goods[key].name +
                '</b>',
            ),
          );
        receipt.textContent = '暂无原料';
        return;
      }
      for (const key of available) {
        const input = recipes[key].input;
        const row = actionBtn(
          icon(input) +
            '<span>' +
            goods[input].name +
            ' × ' +
            w.bag[input] +
            '<small>' +
            goods[key].name +
            ' · ' +
            goods[key].sell +
            ' G</small></span>' +
            icon(key),
          () => selectBatch(key),
          false,
          'goods',
        );
        row.dataset.recipe = key;
        stock.append(row);
      }
      selectBatch(available[0]);
    }
    function selectBatch(key) {
      const s = specs(stationId, levelOf(wallet(), stationId));
      chosen = key;
      for (const row of stock.children) row.setAttribute('aria-pressed', String(row.dataset.recipe === key));
      $('basket').hidden = false;
      receipt.textContent = s.capacity + ' 份 / 批 · ' + s.duration + ' 分钟';
      amount(1);
    }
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
          ? ['捡到第一枚蛋啦？做个松软的蛋糕正合适！', '初めての卵？ふわふわのケーキにぴったりだね！']
          : store.hello;
      speak(person, store.keeper, greeting ? hello : store.lines[person.line++ % store.lines.length]);
    }
    function amount(n) {
      if (mode === 'station') {
        const max = Math.min(
          specs(stationId, levelOf(wallet(), stationId)).capacity,
          wallet().bag[recipes[chosen].input],
        );
        quantity = Math.max(1, Math.min(n, max));
        $('quantity').textContent = quantity;
        $('less').disabled = quantity <= 1;
        $('more').disabled = $('all').disabled = quantity >= max;
        trade.disabled = !max;
        trade.textContent = stations[stationId].verb + ' × ' + quantity;
        return;
      }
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
      const w = wallet(),
        c = crops[goods[id].crop];
      const owned = w.bag[id];
      if (c && mode === 'buy') {
        const { count, days } = forecast(c, w.day);
        receipt.textContent = '预计 ' + days + ' 天收 ' + count + ' 茬　·　已有 ' + owned + ' 粒';
      } else {
        receipt.textContent = '持有 ' + owned + ' 份';
      }
      $('basket').hidden = false;
      amount(1);
    }
    function showOrder(shop) {
      const current = wallet();
      const { id, count, reward, title, story, keeper, done, available, owned, used } = orderFor(
        current,
        shop,
      );
      const card = document.createElement('section');
      card.className = 'request';
      const heading = document.createElement('h3');
      heading.textContent = mode === 'journal' ? keeper + ' · ' + title : title;
      const premium = available && used.some(([key]) => goods[key].rank);
      const note = document.createElement('p');
      note.textContent = premium
        ? '交付 ' + used.map(([key, n]) => goods[key].name + ' × ' + n).join('、')
        : story;
      const row = document.createElement('div');
      row.className = 'goods';
      row.innerHTML =
        icon(id) +
        '<span>' +
        goods[id].name +
        ' × ' +
        count +
        '<small>' +
        (done ? '已交付' : '持有 ' + owned) +
        '</small></span><strong>' +
        reward +
        ' G</strong>';
      card.append(heading);
      if (mode === 'order' || premium) card.append(note);
      card.append(row);
      if (mode === 'order' && !done) {
        const button = document.createElement('button');
        button.disabled = !available;
        button.textContent = available
          ? premium
            ? '交付 · 含品质加价'
            : '交付'
          : '还差 ' + (count - owned) + ' 份';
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
          !service ||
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
      if (service && service !== 'land') stock.append(menu);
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
          if (!who && k === PeachEstate.kinds.length) {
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
            receipt.textContent = '摆放位置被占用';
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
              : stamp(w.day + kind.wait) + '迎来' + kind.baby + '，预留 1 个栏位。',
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
                ? '已预留栏位 · ' + stamp(next.estate.pens[k].due) + '出生'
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
            ? '<b>' + names[selectedLot] + '田</b><small>3 × 3</small>'
            : '六块田已全部开垦';
        actions.append(guide);
        ask('field');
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
        line('初始栏位 2', 'penGuide');
        const cost = document.createElement('div');
        cost.className = 'penGuide';
        cost.textContent = kind.adult + ' · ' + kind.cost + ' G / 只';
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
            row.textContent = n === p.size && p.due ? '已预留 · ' + stamp(p.due) + '出生' : '空栏位';
          }
          list.append(row);
        }
        ask('buy');
        ask('expand');
        if (service) {
          const tip = document.createElement('p');
          tip.className = 'penGuide';
          if (service === 'builder') tip.textContent = p.level === 2 ? '已满级' : '繁育未开放';
          else if (p.size + Number(!!p.due) >= p.level * 2)
            tip.textContent = p.level === 1 ? '栏位已满' : p.due ? '幼崽已占位' : '栏位已满';
          else tip.textContent = '送至' + kind.name;
          actions.append(tip);
        } else if (p.due || p.size === 4 || p.level === 1) {
          const tip = document.createElement('p');
          tip.className = 'penGuide';
          tip.textContent = p.due
            ? kind.baby + '将在' + stamp(p.due) + '出生'
            : p.size === 4
              ? '栏位已满'
              : (k ? '繁育' : '孵化') + '未开放';
          actions.append(tip);
        } else {
          const fed = PeachEstate.fed(w, k);
          const tip = document.createElement('p');
          tip.className = 'penGuide';
          tip.textContent =
            fed >= 2 ? kind.wait + ' 天后出生，喂满 ' + kind.grow + ' 天长大' : '成年已喂食 ' + fed + '/2';
          actions.append(tip);
          ask('breed');
        }
      }
    }
    function showNotes() {
      const { estate } = wallet();
      if (!estate.pens.some((p) => p.size)) {
        const note = document.createElement('div');
        note.className = 'ledgerLine';
        note.textContent = '暂无动物';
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
        flock.firstEgg && stamp(flock.firstEgg) + ' · 第一枚鸡蛋',
        flock.grew && stamp(flock.grew) + ' · 米粒长大了',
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
      receipt.textContent = '6 时出门 · 18 时回棚';
    }
    function showMine() {
      const { ore, bag, tools } = wallet();
      const found = veins.filter((_, i) => ore.mask & (1 << i)).length;
      stock.append(
        node(
          'div',
          'noteHeading',
          '<b>青灯山</b><span>今日 ' + found + '/' + veins.length + '　累计 ' + ore.total + '</span>',
        ),
      );
      const grid = node('div', 'oreGrid');
      for (const [id, m] of Object.entries(metals))
        grid.append(
          node('div', 'telemetry', icon(id) + '<span>' + m.name + '</span><b>× ' + bag[id] + '</b>'),
        );
      stock.append(grid);
      const interval = pickInterval(tools.pick);
      if (interval)
        stock.append(
          node(
            'div',
            'telemetry',
            icon('pick') +
              '<span>' +
              finishes[tools.pick] +
              '矿镐</span><b>再采 ' +
              (interval - (ore.total % interval)) +
              ' 次 +1</b>',
          ),
        );
      showWateringMode();
      receipt.textContent = '午夜更新';
    }
    function showWateringMode() {
      const current = wallet(),
        q = canQuote(current);
      const card = document.createElement('section');
      card.className = 'request toolCard';
      const row = document.createElement('div');
      row.className = 'goods';
      const note = document.createElement('p');
      row.innerHTML =
        icon('can') +
        '<span>' +
        (q ? '铜' : finishes[levelOf(current, 'can')]) +
        '水壶<small>' +
        (q ? '单格 / 三格' : stamp(current.tools.canDay) + '制成') +
        '</small></span><strong>' +
        (q ? '待打造' : current.tools.wide ? ranges[levelOf(current, 'can')] : '单格') +
        '</strong>';
      card.append(row, note);
      stock.append(card);
      if (!q) {
        const toggle = document.createElement('button');
        toggle.textContent = current.tools.wide ? '切换为单格' : '切换为' + ranges[levelOf(current, 'can')];
        toggle.onclick = () => {
          if (!dialog.open || mode !== 'minebook' || wallet().tools !== current.tools) return;
          if (!commit({ ...wallet(), tools: { ...current.tools, wide: !current.tools.wide } })) {
            receipt.textContent = '未能存档，模式未变';
            return;
          }
          draw();
          receipt.textContent = wallet().tools.wide ? '已开启范围浇水' : '已开启单格浇水';
        };
        card.append(toggle);
        return;
      }
      note.textContent = '铁匠铺 · 180 G + 铜矿 × 3';
    }
    let waterTab, focusFish;
    function showFish() {
      const { fish, day, minutes, tools } = wallet();
      const { waters, species, ids, periods, period } = PeachFishing;
      const areas = Object.keys(waters),
        time = period(minutes);
      chooseTab(Object.values(waters), areas.indexOf(waterTab), (i) => {
        waterTab = areas[i];
        focusFish = null;
      });
      const now = PeachFishing.available(waterTab, day, minutes);
      focusFish ??= now.find((id) => fish.book[id]) ?? now[0];
      const grid = node('div', 'fishGrid');
      const entry = node('div', 'fishDetail');
      function selectFish(id) {
        focusFish = id;
        for (const cell of grid.children) cell.setAttribute('aria-pressed', String(cell.dataset.fish === id));
        const f = species[id],
          record = fish.book[id];
        const hours =
          f.times.length === 4
            ? '全天'
            : periods[f.times[0]].slice(0, 2) + '–' + periods[f.times.at(-1)].slice(-2) + ' 时';
        entry.innerHTML =
          '<b>' +
          (f.rare ? '★ ' : '') +
          (record ? f.name : '未发现') +
          '</b><span>' +
          (f.seasons.length === 4 ? '四季' : f.seasons) +
          '　' +
          hours +
          '</span><small>' +
          (record
            ? stamp(record.first) + '初见 · ' + record.total + ' 尾 · 最大 ' + record.best + ' cm'
            : now.includes(id)
              ? '此刻出没'
              : '此刻未出没') +
          '</small>';
      }
      for (const id of ids) {
        const f = species[id];
        if (f.water !== waterTab) continue;
        const found = fish.book[id],
          live = now.includes(id);
        const name = found ? f.name : '未发现';
        const cell = actionBtn(
          icon(id) + '<span>' + (found ? name : '？') + '</span>' + (f.rare ? '<i>★</i>' : ''),
          () => selectFish(id),
          false,
          'fishTile' + (found ? '' : ' mystery') + (live ? ' live' : ''),
        );
        cell.dataset.fish = id;
        cell.setAttribute(
          'aria-label',
          name +
            (f.rare ? ' · 稀有' : '') +
            (live ? ' · 此刻出没' : '') +
            ' · ' +
            f.seasons +
            ' · ' +
            f.times,
        );
        grid.append(cell);
      }
      selectFish(focusFish);
      stock.append(
        node(
          'div',
          'fishNow',
          '<span>' +
            calendar(day).season +
            ' · ' +
            time +
            '　<b>● 此刻出没</b></span><span>已发现 ' +
            Object.keys(fish.book).length +
            ' / ' +
            ids.length +
            '</span>',
        ),
        grid,
        entry,
      );
      receipt.textContent =
        '稀有鱼 ' +
        PeachFishing.chance(tools.rod) +
        '%　·　免费饵 ' +
        (PeachFishing.allowance - fish.used) +
        ' / ' +
        PeachFishing.allowance;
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
      const feed = action(
        'feed',
        null,
        hungry
          ? '撒饲料 · ' + hungry + ' 尾'
          : school.length === 0
            ? '空塘'
            : school.every((f) => f.age === 2)
              ? '已成熟'
              : '今天已喂过',
        !hungry,
      );
      stock.append(feed);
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
      if (school.length >= PeachPasture.capacity) return;
      const choices = document.createElement('div');
      choices.className = 'stockFish';
      for (const id of PeachFishing.ids) {
        if (!bag[id]) continue;
        const button = action('stock', id, '');
        button.innerHTML =
          icon(id) + '<span>' + goods[id].name + '<small>放养 · 有 ' + bag[id] + '</small></span>';
        choices.append(button);
      }
      if (choices.children.length) stock.append(choices);
    }
    function showMap() {
      const location = area();
      const inBarn = ['coop', 'cowshed', 'pigsty'].includes(location);
      const here = inBarn ? 'ranch' : location;
      const places = {
        ranch: [130, 40, '花铃牧场'],
        farm: [130, 130, '自家农场'],
        mine: [46, 24, '青灯矿洞'],
        quarry: [46, 64, '青灯山'],
        cottage: [79, 98, '农舍'],
        pond: [130, 218, '荷风鱼塘'],
        town: [249, 130, '溪桥镇'],
        hall: [249, 91, '公所'],
        seedshop: [209, 25, '种子店'],
        bakery: [294, 25, '面包房'],
        woodshop: [228, 58, '木工坊'],
        florist: [266, 166, '花舍'],
        teahouse: [290, 201, '茶屋'],
        smithy: [290, 236, '铁匠铺'],
      };
      const panel = document.createElement('div');
      panel.className = 'atlas';
      panel.innerHTML =
        '<svg viewBox="0 0 336 255" role="img" aria-label="桃溪周边地图"><rect width="336" height="255" rx="10" fill="#e5dfa4"/><path d="M9 43L40 5L69 43M14 59L66 13L85 55" fill="#9fb17b"/><path d="M173 -8Q204 64 181 108T200 186T171 271" fill="none" stroke="#71b9ba" stroke-width="18"/><ellipse cx="127" cy="218" rx="54" ry="27" fill="#78bfc2"/><path d="M130 46V218M46 24V130H130L79 98M130 130H249L266 166L290 201V236M249 130V91L228 58L209 25H294" stroke="#b78952" stroke-width="4" stroke-dasharray="7 3" fill="none"/><path d="M165 126H195M165 134H195" stroke-width="3" stroke="#7e4f31"/>' +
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
    }
    function showBait() {
      const { coins } = wallet();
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
    let focusSeason = 0;
    function showCalendar() {
      const tabs = document.createElement('div');
      tabs.className = 'plotsMenu';
      dialog.dataset.season = seasons[focusSeason];
      for (const [i, label] of [...seasons].entries()) {
        const btn = document.createElement('button');
        btn.dataset.season = label;
        btn.textContent = label;
        btn.setAttribute('aria-pressed', String(i === focusSeason));
        btn.onclick = () => {
          focusSeason = i;
          draw();
          stock.scrollTop = 0;
        };
        tabs.append(btn);
      }
      stock.append(tabs);

      const table = document.createElement('table');
      table.className = 'almanac';
      const row = (...values) => {
        const tr = document.createElement('tr');
        for (const value of values) {
          const td = document.createElement(table.children.length ? 'td' : 'th');
          td.innerHTML = value;
          tr.append(td);
        }
        table.append(tr);
      };
      row('作物', '初收', '普通', '银星', '金星');
      for (const [id, c] of Object.entries(crops)) {
        if (!c.sow.includes(seasons[focusSeason])) continue;
        row(
          '<span>' + icon(id) + c.name + '</span>',
          c.days + ' 天' + (c.again ? '<small>再收 ' + c.again + ' 天</small>' : ''),
          ...grades.map((_, rank) => goods[item(id, rank)].sell),
        );
      }
      stock.append(table);
    }

    function draw(autoSelect = true) {
      const { bag, coins } = wallet();
      $('wallet').textContent = coins + ' G';
      stock.replaceChildren();
      chosen = null;
      $('basket').hidden = true;
      receipt.textContent = '';
      $('dispatch').hidden = true;
      if (mode === 'dispatch') return showDispatch();
      if (mode === 'station') return showStation();
      if (mode === 'computer') return showComputer();
      if (mode === 'calendar') return showCalendar();
      if (mode === 'chat') return;
      if (mode === 'order') return showOrder(person.merchant);
      if (mode === 'notes' || mode === 'birds') return showNotes();
      if (mode === 'fishbook') return showFish();
      if (mode === 'minebook') return showMine();
      if (mode === 'map') return showMap();
      if (mode === 'estate') return showEstate();
      if (mode === 'pond') return showPond();
      if (mode === 'workshop') return showForge();
      if (mode === 'bait') return showBait();
      if (mode === 'journal') {
        for (const shop of Object.keys(stores)) showOrder(shop);
        receipt.textContent = '午夜更新';
        return;
      }
      const picking = mode === 'seeds';
      const inventoryPage = mode === 'bag' || picking;
      const today = wallet().day;
      const list =
        mode === 'buy'
          ? store.stock.filter((id) => !goods[id].crop || canSow(goods[id].crop, today))
          : (picking ? seeds : ids).filter((id) => bag[id] > 0);
      if (picking) {
        $('clerk').textContent = stamp(today);
        const { tools } = wallet();
        if (tools.hoe) {
          const btn = actionBtn(
            icon('hoe') +
              '<span>' +
              finishes[tools.hoe] +
              '锄头</span><strong>' +
              (tools.hoeSingle ? '单格' : ranges[tools.hoe]) +
              ' ⇄</strong>',
            () => {
              const w = wallet();
              if (mode !== 'seeds' || tools !== w.tools) return;
              submit({ ...w, tools: { ...tools, hoeSingle: !tools.hoeSingle } }, '');
            },
            false,
            'goods',
          );
          btn.dataset.range = 'hoe';
          stock.append(btn);
        }
      }
      if (!list.length) {
        stock.append(node('div', 'muted', picking ? '暂无种子' : '背包空空'));
        return;
      }
      for (const id of list) {
        const crop = goods[id].crop,
          c = crops[crop];
        const row = document.createElement('button');
        row.className = 'goods';
        row.dataset.item = id;
        const price = inventoryPage ? '× ' + bag[id] : goods[id][mode] + ' G';
        const allowed = c && canSow(crop, today);
        const label =
          c && (picking || mode === 'buy')
            ? c.name
            : mode === 'bag' && goods[id].base
              ? crops[goods[id].base].name
              : goods[id].name;
        const detail =
          !c || mode === 'sell'
            ? ''
            : !allowed
              ? c.sow + '可种'
              : inventoryPage
                ? wallet().seed === crop
                  ? '已选'
                  : ''
                : c.days + ' 天';
        row.innerHTML =
          icon(id) +
          '<span>' +
          label +
          '</span>' +
          (detail ? '<small>' + detail + '</small>' : '') +
          '<strong>' +
          price +
          '</strong>';
        row.setAttribute('aria-label', [goods[id].name, detail, price].filter(Boolean).join('，'));
        if (inventoryPage && !c) {
          row.setAttribute('aria-pressed', 'false');
          row.onclick = () => {
            for (const tile of stock.children)
              if (!goods[tile.dataset.item].crop) tile.setAttribute('aria-pressed', String(tile === row));
            receipt.textContent = goods[id].name + '　·　售价 ' + goods[id].sell + ' G';
          };
        } else if (inventoryPage) {
          row.disabled = !allowed;
          row.setAttribute('aria-pressed', String(!!allowed && wallet().seed === crop));
          row.onclick = () => {
            if (!dialog.open || person || !['bag', 'seeds'].includes(mode)) return;
            if (chooseSeed(crop)) close();
            else receipt.textContent = '选种失败，请检查存档';
          };
        } else {
          row.setAttribute('aria-pressed', 'false');
          row.onclick = () => select(id);
        }
        stock.append(row);
      }
      if (autoSelect && !inventoryPage) select(list[0]);
    }
    function page(value, greeting = false) {
      mode = value;
      if (mode === 'fishbook') {
        const here = area();
        waterTab = Object.hasOwn(PeachFishing.waters, here) ? here : 'farm';
        focusFish = null;
      }
      dialog.dataset.page = mode;
      $('choices').hidden = !store || mode === 'estate';
      $('build').hidden = person?.merchant !== 'woodshop';
      const notes = ['notes', 'birds', 'fishbook', 'minebook'].includes(mode);
      $('bagTabs').hidden =
        !!store ||
        [
          'dispatch',
          'station',
          'computer',
          'map',
          'pond',
          'bait',
          'workshop',
          'estate',
          'seeds',
          'calendar',
        ].includes(mode);
      $('noteTabs').hidden = !notes;
      const smithTalk = mode === 'workshop' && person?.merchant === 'smithy';
      $('backBag').hidden = !smithTalk && (mode !== 'estate' || !person);
      const back = $('backBag');
      back.textContent = smithTalk || person?.service ? '交谈' : store ? '‹ 店铺' : '‹ 背包';
      back.setAttribute(
        'aria-label',
        smithTalk || person?.service ? '交谈' : store ? '返回店铺' : '返回背包',
      );
      back.onclick = () => {
        if (smithTalk) {
          const smith = person;
          close();
          smith.wave = performance.now() / 1000;
          smith.line ??= 0;
          const lines = [
            [
              '银时，你那双握刀的手，改拿锄头了？',
              '銀時、刀を握ってたその手で、今はクワかい？',
              '一样要挥。这个能长出晚饭。',
              '振るのは一緒だ。こっちは晩飯が育つ。',
            ],
            [
              '给鱼竿打上紫晶，鱼会多看它两眼。',
              '紫水晶の竿なら、魚も二度見するぜ。',
              '但愿它们记得咬钩。',
              '食いつくのも忘れずにな。',
            ],
          ];
          speak({ ...smith, merchant: false }, '高杉晋助', lines[smith.line++ % lines.length]);
          return;
        }
        if (person?.service) {
          const resident = person;
          close();
          resident.chat();
        } else page(store ? 'chat' : 'bag');
      };
      if (store) $('clerk').textContent = '店主 · ' + store.keeper;
      if (mode === 'estate')
        $('storeName').textContent = person?.service
          ? person.name + (person.service === 'land' ? ' · 开垦' : ' · 动物')
          : store
            ? store.keeper + ' · 建造'
            : estateTab === PeachEstate.kinds.length
              ? '农舍'
              : PeachEstate.kinds[estateTab].name + '账本';
      else if (store) $('storeName').textContent = store.name;
      else if (!$('bagTabs').hidden) $('storeName').textContent = '背包';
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
      $('storeName').textContent = store?.name ?? '背包';
      if (initialPage === 'pond' || initialPage === 'map') {
        dialog.dataset.kind = 'stream';
        $('clerk').textContent = initialPage === 'pond' ? '养鱼手账' : '';
        $('storeName').textContent = initialPage === 'pond' ? '荷风鱼塘' : '桃溪地图';
      }
      if (initialPage === 'calendar') {
        const now = calendar(wallet().day);
        focusSeason = now.index;
        $('clerk').textContent =
          stamp(wallet().day) +
          ' · ' +
          (now.left ? now.left + 1 + ' 天后' : '明天') +
          '入' +
          seasons[(now.index + 1) % 4];
        $('storeName').textContent = '农事历';
      }
      if (initialPage === 'seeds') {
        $('storeName').textContent = '种子袋';
      }
      if (initialPage === 'dispatch') {
        cart.clear();
        $('storeName').textContent = '出货箱';
      }
      if (initialPage === 'computer') {
        screen = 0;
        $('storeName').textContent = '农舍电脑';
      }
      if (initialPage === 'station') {
        const level = levelOf(wallet(), stationId);
        $('storeName').textContent = (level > 1 ? finishes[level] : '') + stations[stationId].name;
      }
      if (initialPage === 'workshop') {
        device = 'can';
        dialog.dataset.kind = 'smithy';
        $('clerk').textContent = '铁匠铺';
        $('storeName').textContent = '锻匠 · 高杉晋助';
      }
      if (initialPage === 'bait') {
        dialog.dataset.kind = 'stream';
        const w = wallet();
        $('clerk').textContent = calendar(w.day).season + ' · ' + PeachFishing.period(w.minutes);
        $('storeName').textContent = PeachFishing.waters[area()] + '垂钓';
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
        page(tab.dataset.page);
      };
    $('more').onclick = () => amount(quantity + 1);
    $('less').onclick = () => amount(quantity - 1);
    $('all').onclick = () => amount(99);
    trade.onclick = () => {
      if (!chosen || !dialog.open) return;
      if (mode === 'station') {
        submit(
          processBatch(wallet(), stationId, chosen, quantity),
          '加工中 · ' + specs(stationId, levelOf(wallet(), stationId)).duration + ' 分钟',
        );
        return;
      }
      if (!person) return;
      const current = wallet(),
        next = exchange(current, person.merchant, mode, chosen, quantity);
      if (!next) {
        draw();
        receipt.textContent = '交易已失效';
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
      calendar: () => (dialog.open && mode === 'calendar' ? close() : open(null, 'calendar')),
      seeds: () => open(null, 'seeds'),
      dispatch: () => open(null, 'dispatch'),
      computer: () => open(null, 'computer'),
      station: (id) => {
        if (!dialog.open) {
          stationId = id;
          open(null, 'station');
        }
      },
      live: () => {
        if (!dialog.open) return false;
        if (mode === 'computer') return true;
        if (mode !== 'station') return false;
        const w = wallet();
        return w.works[stationId]?.end > minute(w);
      },
      refresh: (newDay) => {
        if (dialog.open && mode === 'computer' && !newDay) {
          const w = wallet();
          $('clerk').textContent = screenTime(w);
        }
        if (dialog.open && ((mode === 'computer' && newDay) || mode === 'station')) {
          const top = stock.scrollTop;
          draw();
          stock.scrollTop = top;
        }
      },
      estate: (k) => {
        if (!Number.isInteger(k) || k < 0 || k > PeachEstate.kinds.length) return;
        selectedLot = undefined;
        estateTab = k;
        if (k === PeachEstate.kinds.length) selectedRoom = wallet().estate.house.level;
        open(null, 'estate');
      },
      workshop: (smith = null) => open(smith, 'workshop'),
      map: () => (dialog.open && mode === 'map' ? close() : open(null, 'map')),
      pond: () => open(null, 'pond'),
      chooseBait: () => open(null, 'bait'),
    };
  }
  return {
    create,
    crops,
    shopIds: Object.keys(stores),
    metals,
    veins,
    veinIndex,
    floors: strata.length,
    stations,
    tints: [0, 0xe87939, 0xc9e6ff, 0xffc33a, 0xc574ff],
    restoreTools,
    levelOf,
    pickInterval,
    specs,
    upgrade,
    recipes,
    craft,
    restoreWorks,
    collectBatch,
    processBatch,
    ship,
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
