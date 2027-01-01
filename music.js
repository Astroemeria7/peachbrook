// Web Audio schedules the mix independently of the render loop.
(() => {
  const button = document.getElementById('music');
  const tracks = {
    farm: { file: 'spring.mp3', title: '溪畔春晨' },
    cottage: { file: 'hearth.mp3', title: '炉边小憩' },
    town: { file: 'market.mp3', title: '溪桥早市' },
  };
  let enabled = true,
    ctx,
    master,
    scene = 'farm',
    audible,
    waiting,
    cleanup;
  try {
    enabled = localStorage.getItem('peachbrook-music') !== 'off';
  } catch {}
  function reflect() {
    const on = enabled && ctx?.state === 'running' && !!(audible || waiting);
    const action = on ? '关闭音乐' : '开启音乐';
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', action);
    button.title = action + ' (M) · ' + (audible || tracks[scene]).title;
  }
  function load(track) {
    if (!track.loading) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      track.loading = fetch(track.file, { signal: controller.signal })
        .then((r) => {
          if (!r.ok) throw Error('Music unavailable');
          return r.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => {
          track.loading = null;
          return null;
        })
        .finally(() => clearTimeout(timeout));
    }
    return track.loading;
  }
  function retire() {
    let fading = false;
    for (const track of Object.values(tracks)) {
      if (!track.source || track === audible) continue;
      if (ctx.currentTime < track.end) {
        fading = true;
        continue;
      }
      track.offset = (ctx.currentTime - track.origin) % track.source.buffer.duration;
      track.source.stop();
      track.source.disconnect();
      track.gain.disconnect();
      track.source = track.gain = null;
    }
    if (fading && ctx.state === 'running') cleanup = setTimeout(retire, 150);
  }
  function mix(next, buffer) {
    if (next === audible) return;
    const now = ctx.currentTime,
      duration = audible ? 1.85 : 0.85;
    if (!next.source) {
      const node = (next.source = ctx.createBufferSource());
      node.buffer = buffer;
      node.loop = true;
      next.gain = ctx.createGain();
      next.gain.gain.value = 0;
      node.connect(next.gain).connect(master);
      next.origin = now - (next.offset || 0);
      node.start(now, next.offset || 0);
    }
    // Start at each actual gain, even on a mid-fade U-turn. Keep total power constant.
    for (const track of Object.values(tracks)) {
      if (!track.source) continue;
      const gain = track.gain.gain,
        start = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(start, now);
      for (let i = 1; i <= 32; i++) {
        const f = i / 32,
          angle = (f * Math.PI) / 2;
        const tail = start * Math.cos(angle);
        gain.linearRampToValueAtTime(
          track === next ? Math.hypot(tail, Math.sin(angle)) : i === 32 ? 0 : tail,
          now + duration * f,
        );
      }
      track.end = now + duration;
    }
    audible = next;
    clearTimeout(cleanup);
    cleanup = setTimeout(retire, duration * 1000 + 50);
  }
  async function play() {
    const next = tracks[scene];
    if (!enabled || !ctx || document.hidden || waiting === next) return;
    waiting = null;
    if (next === audible) {
      reflect();
      return;
    }
    waiting = next;
    reflect();
    const buffer = await load(next);
    if (waiting !== next) return;
    waiting = null;
    if (enabled && !document.hidden && buffer) mix(next, buffer);
    reflect();
  }
  function start() {
    if (!enabled || document.hidden) return;
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try {
        ctx = new Context({ sampleRate: 32000 });
      } catch {
        ctx = new Context();
      }
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      ctx.onstatechange = reflect;
    }
    if (ctx.state !== 'running') ctx.resume().then(retire).catch(reflect);
    master.gain.setTargetAtTime(0.64, ctx.currentTime, 0.045);
    play();
  }
  function gesture(e) {
    if (e.target === button || e.code === 'KeyM' || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    if (!ctx || ctx.state !== 'running' || (!waiting && audible !== tracks[scene])) start();
  }
  for (const event of ['keydown', 'pointerdown', 'click']) window.addEventListener(event, gesture);
  button.onclick = () => {
    enabled = !(enabled && ctx?.state === 'running' && (audible || waiting));
    if (enabled) start();
    else {
      waiting = null;
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      setTimeout(() => {
        if (!enabled) ctx.suspend().catch(reflect);
      }, 130);
    }
    try {
      localStorage.setItem('peachbrook-music', enabled ? 'on' : 'off');
    } catch {}
    reflect();
  };
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(reflect);
    else if (enabled) start();
  });
  window.peachMusic = {
    prepare(id) {
      if (enabled && ctx) load(tracks[id]);
    },
    select(id) {
      scene = id;
      play();
    },
    release(id) {
      const t = tracks[id];
      if (t !== audible && t !== waiting) t.loading = null;
    },
  };
  reflect();
})();
