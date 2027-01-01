// Shop prices are in whole G. Inventory keys remain stable across save versions.
const PeachMarket = (() => {
  const goods = {
    turnip: { name: '萝卜', sell: 10 },
    bread: { name: '蜂蜜面包', buy: 8, sell: 5 },
    roll: { name: '奶油卷', buy: 12, sell: 7 },
    pie: { name: '桃子派', buy: 20, sell: 12 },
    daisy: { name: '雏菊', buy: 6, sell: 4 },
    rose: { name: '粉蔷薇', buy: 14, sell: 8 },
    hyacinth: { name: '风信子', buy: 18, sell: 11 },
  };
  const stores = {
    bakery: {
      name: '麦香面包房',
      keeper: '麦穗',
      stock: ['bread', 'roll', 'pie'],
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
      hello: '欢迎呀，来挑一枝花吧。',
      lines: [
        '闻到了吗？是窗下那盆风信子，昨晚才开的。',
        '麦穗总在第一炉面包出炉时来换花，那时街上还很安静。',
        '萝卜开的小白花也很可爱。下回我想试试用它扎花束。',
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
    return { coins, bag: { ...wallet.bag, [id]: count } };
  }
  // Small hand-drawn shop signs and inventory illustrations, no external requests.
  const drawings = {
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
  const icon = (id) =>
    '<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" stroke="#6a3921" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.25">' +
    drawings[id] +
    '</svg>';
  function create({ speak, hush, ready, lock, wallet, commit }) {
    const $ = (id) => document.getElementById(id),
      dialog = $('market'),
      stock = $('stock'),
      receipt = $('receipt'),
      trade = $('trade');
    const tabs = [...$('choices').querySelectorAll('button')];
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
      speak(person, store.keeper, greeting ? store.hello : store.lines[person.line++ % store.lines.length]);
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
      receipt.textContent = '';
      $('basket').hidden = false;
      amount(1);
    }
    function draw(autoSelect=true) {
      const { bag, coins } = wallet();
      $('wallet').textContent = coins + ' G';
      stock.replaceChildren();
      chosen = null;
      $('basket').hidden = true;
      receipt.textContent = '';
      if (mode === 'chat') return;
      const list = mode === 'buy' ? store.stock : ids.filter((id) => bag[id] > 0);
      if (!list.length) {
        stock.textContent = '背包空空，去牧场收点萝卜吧。';
        return;
      }
      for (const id of list) {
        const row = document.createElement(mode === 'bag' ? 'div' : 'button');
        row.className = 'goods';
        row.dataset.item = id;
        const price = mode === 'bag' ? '× ' + bag[id] : goods[id][mode] + ' G';
        const detail = mode === 'bag' ? '售价 ' + goods[id].sell + ' G' : '持有 ' + bag[id];
        row.innerHTML =
          icon(id) +
          '<span>' +
          goods[id].name +
          '<small>' +
          detail +
          '</small></span><strong>' +
          price +
          '</strong>';
        if (mode !== 'bag') {
          row.setAttribute('aria-pressed', 'false');
          row.onclick = () => select(id);
        }
        stock.append(row);
      }
      if (autoSelect && mode !== 'bag') select(list[0]);
    }
    function page(value, greeting = false) {
      mode = value;
      dialog.dataset.page = mode;
      $('choices').hidden = mode === 'bag';
      for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.page === mode));
      if (mode === 'chat') talk(greeting);
      else hush();
      draw();
      stock.scrollTop = 0;
    }
    function open(who) {
      if (dialog.open || !ready()) return;
      person = who;
      store = who ? stores[who.merchant] : null;
      lock();
      dialog.dataset.kind = person?.merchant ?? 'bag';
      $('clerk').textContent = store ? '店主 · ' + store.keeper : '桃溪牧语';
      $('storeName').textContent = store?.name ?? '我的背包';
      page(store ? 'chat' : 'bag', true);
      dialog.showModal();
      (store ? tabs[0] : $('leave')).focus({ preventScroll: true });
    }
    function toggleBag() {
      if (dialog.open) {
        if (mode === 'bag') close();
        return;
      }
      open(null);
    }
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
    for (const tab of tabs) tab.onclick = () => page(tab.dataset.page);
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
      receipt.textContent = message + (saved ? '' : ' · 未存档');
    };
    return { isOpen: () => dialog.open, visit: open, toggleBag };
  }
  return { create, inventory, quote, exchange };
})();
