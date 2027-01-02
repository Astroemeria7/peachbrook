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
  // Render short, non-musical action sounds once per session. Each play needs
  // just one mono source, with its gain already shaped down to silence.
  const samples = new Map(),
    voices = new Set();
  function renderEffect(id) {
    const rate = 24000,
      out = new Float32Array(rate);
    let size = 0,
      seed = 1749;
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    // A frequency sweep, or a low-passed burst of noise if "end" is omitted.
    function layer(at, duration, level, start, end, attack = 0.003) {
      const offset = Math.round(at * rate),
        n = Math.round(duration * rate);
      let phase = 0,
        noise = 0;
      for (let j = 0; j < n; j++) {
        const u = j / n;
        let value;
        if (end === undefined) {
          noise += (random() * 2 - 1 - noise) * start;
          value = noise;
        } else {
          phase += (2 * Math.PI * (start + (end - start) * u)) / rate;
          value = Math.sin(phase);
        }
        out[offset + j] += level * value * Math.min(1, j / (rate * attack)) * (1 - u) ** 3;
      }
      size = Math.max(size, offset + n);
    }
    function scatter(count, spread, wet) {
      for (let i = 0; i < count; i++) {
        const at = random() * spread;
        if (wet) {
          const f = 340 + random() * 870;
          layer(at, 0.065, 0.047, f, f * 1.6);
        } else layer(at, 0.035, 0.139, 0.77);
      }
    }
    switch (id) {
      case 'mine':
      case 'forge':
        layer(0, 0.15, 0.38, 0.77);
        layer(0, 0.16, 0.26, 185, 68);
        layer(0.002, 0.42, 0.114, 1360, 1356);
        layer(0.004, 0.28, 0.064, 2190, 2181);
        if (id === 'mine') for (const t of [0.105, 0.16, 0.245]) layer(t, 0.089, 0.18, 0.59);
        else layer(0.02, 0.58, 0.06, 889, 890);
        break;
      case 'cast':
        layer(0, 0.33, 0.28, 0.18, undefined, 0.105);
        layer(0.046, 0.24, 0.045, 710, 285, 0.08);
        break;
      case 'plop':
      case 'catch':
      case 'pond':
        layer(0, 0.33, id === 'catch' ? 0.4 : 0.26, 0.38);
        layer(0.012, 0.142, 0.17, 195, 481);
        scatter(id === 'plop' ? 5 : 18, id === 'plop' ? 0.19 : 0.38, true);
        break;
      case 'bite':
        layer(0, 0.12, 0.24, 0.52);
        layer(0.001, 0.18, 0.166, 550, 1180);
        layer(0.085, 0.22, 0.132, 860, 1570);
        break;
      case 'feed':
        layer(0, 0.38, 0.15, 0.46, undefined, 0.048);
        scatter(38, 0.34, false);
        for (const t of [0.245, 0.365]) layer(t, 0.074, 0.129, 312, 163);
        break;
      case 'sow':
        layer(0, 0.148, 0.27, 151, 54);
        layer(0.013, 0.248, 0.31, 0.32);
        scatter(22, 0.28, false);
        break;
      case 'water':
        layer(0, 0.66, 0.225, 0.42, undefined, 0.133);
        scatter(34, 0.48, true);
        break;
      case 'harvest':
        layer(0, 0.181, 0.21, 0.55);
        layer(0.041, 0.134, 0.19, 268, 633);
        break;
      default:
        return;
    }
    const buffer = ctx.createBuffer(1, size, rate);
    buffer.getChannelData(0).set(out.subarray(0, size));
    return buffer;
  }
  function effect(id) {
    if (!enabled || document.hidden || ctx?.state !== 'running' || voices.size >= 4) return;
    const buffer = samples.get(id) ?? renderEffect(id);
    if (!buffer) return;
    samples.set(id, buffer);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 0.966 + Math.random() * 0.068;
    source.connect(master);
    source.onended = () => {
      voices.delete(source);
      source.disconnect();
    };
    voices.add(source);
    source.start();
  }
  function stopEffects() {
    for (const s of voices) s.stop();
    voices.clear();
  }
  // Runtime Japanese dialogue. Resolve only local Japanese voices and leave
  // Chinese subtitles intact on browsers without a speech engine.
  const cast = {
    银时: ['Reed', 0.83, 0.92],
    新八: ['Eddy', 1.17, 1.18],
    神乐: ['Sandy', 1.32, 1.1],
    伊丽莎白: ['Rocko', 1.06, 1.08],
    冲田总悟: ['Eddy', 1.04, 0.95],
    土方十四郎: ['Rocko', 0.92, 1.07],
    近藤勋: ['Rocko', 0.95, 1.02],
    长谷川泰三: ['Reed', 0.95, 1.05],
    桂小太郎: ['Reed', 1.06, 0.94],
    志村妙: ['Flo', 1.02, 0.96],
    猿飞菖蒲: ['Kyoko', 1.15, 0.93],
    坂本辰马: ['Eddy', 0.96, 1.03],
    登势: ['Grandma', 1, 0.92],
    高杉晋助: ['Rocko', 0.77, 0.98],
  };
  const speech = window.speechSynthesis;
  let utterance,
    interacted = false;
  function silence() {
    if (utterance) {
      utterance.onend = utterance.onerror = null;
      utterance = null;
      speech.cancel();
    }
    if (ctx && enabled) master.gain.setTargetAtTime(0.64, ctx.currentTime, 0.08);
  }
  function line(name, ja, done) {
    silence();
    if (!enabled || !interacted || document.hidden || !speech || !ja || !window.SpeechSynthesisUtterance)
      return;
    try {
      const [preferred, pitch, rate] = cast[name] ?? ['Kyoko', 1, 1];
      const pool = speech.getVoices().filter((v) => /^ja([-_]|$)/i.test(v.lang) && v.localService !== false);
      if (!pool.length) return;
      const voice =
        pool.find((v) => (v.name + ' ' + v.voiceURI).toLowerCase().includes(preferred.toLowerCase())) ??
        pool[0];
      const u = new SpeechSynthesisUtterance(ja);
      u.voice = voice;
      u.lang = 'ja-JP';
      u.pitch = pitch;
      u.rate = rate;
      u.volume = 0.89;
      utterance = u;
      if (ctx) master.gain.setTargetAtTime(0.32, ctx.currentTime, 0.07);
      const started = performance.now();
      u.onend = u.onerror = () => {
        if (utterance !== u) return;
        utterance = null;
        if (ctx && enabled) master.gain.setTargetAtTime(0.64, ctx.currentTime, 0.08);
        done(Math.max(0, Math.min(3300, ja.length * 111) - (performance.now() - started)));
      };
      speech.speak(u);
      return Math.max(7500, ja.length * 340);
    } catch {
      silence();
    }
  }
  speech?.getVoices();
  function reflect() {
    const on = enabled && ctx?.state === 'running';
    const action = on ? '关闭声音' : '开启声音';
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
    interacted = true;
    if (e.target === button || e.code === 'KeyM' || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    if (!ctx || ctx.state !== 'running' || (!waiting && audible !== tracks[scene])) start();
  }
  for (const event of ['keydown', 'pointerdown', 'click']) window.addEventListener(event, gesture);
  button.onclick = () => {
    enabled = !(enabled && ctx?.state === 'running');
    if (enabled) start();
    else {
      waiting = null;
      silence();
      stopEffects();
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
    if (document.hidden) {
      silence();
      stopEffects();
      ctx.suspend().catch(reflect);
    } else if (enabled) start();
  });
  window.peachMusic = {
    effect,
    silence,
    line,
    engaged: () => interacted,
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
