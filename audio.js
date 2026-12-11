window.FISHING_AUDIO = (() => {
  let ctx = null;
  // 声音模式：'water'（默认水滴）| 'cream'（奶油轴）| 'boxwhite'（白轴）| 'tick'（轻叩）| 'off'（关）
  let mode = "water";
  const buffers = new Map();
  let loadingStarted = false;

  const PACKS = {
    cream: {
      keys: [
        "./sounds/cream/a.wav",
        "./sounds/cream/s.wav",
        "./sounds/cream/d.wav",
        "./sounds/cream/f.wav",
        "./sounds/cream/j.wav",
        "./sounds/cream/k.wav"
      ],
      space: "./sounds/cream/space.wav",
      enter: "./sounds/cream/enter.wav"
    },
    boxwhite: {
      keys: [
        "./sounds/boxwhite/k01.mp3",
        "./sounds/boxwhite/k02.mp3",
        "./sounds/boxwhite/k03.mp3",
        "./sounds/boxwhite/k04.mp3",
        "./sounds/boxwhite/k05.mp3",
        "./sounds/boxwhite/k06.mp3"
      ],
      space: "./sounds/boxwhite/enter.mp3",
      enter: "./sounds/boxwhite/enter.mp3"
    },
    tick: {
      keys: ["./sounds/tick/key.wav"],
      space: "./sounds/tick/space.wav",
      enter: "./sounds/tick/enter.wav"
    }
  };

  // 自动响度归一化：只统计有效发声段 RMS，把所有不同轴体与按键切片拉齐到同一舒适音量
  function normalizeBuffer(buf, targetRms = 0.085) {
    let sumSq = 0;
    let activeCount = 0;
    let peak = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < data.length; i++) {
        const a = Math.abs(data[i]);
        if (a > peak) peak = a;
        if (a > 0.008) {
          sumSq += a * a;
          activeCount++;
        }
      }
    }
    if (!activeCount || peak === 0) return buf;
    const rms = Math.sqrt(sumSq / activeCount);
    const scale = Math.min(targetRms / rms, 0.85 / peak);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const data = buf.getChannelData(c);
      for (let i = 0; i < data.length; i++) data[i] *= scale;
    }
    return buf;
  }

  let unlocked = false;

  function ensureCtx() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (!unlocked && ctx) {
      try {
        // 播放 1 采样点静音 buffer，彻底唤醒 iOS Safari / 微信浏览器硬件音频通道
        const silent = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
        unlocked = true;
      } catch {}
    }
    if (!loadingStarted) {
      loadingStarted = true;
      preloadAll();
    }
    return ctx;
  }

  function withReadyAudio(fn) {
    const c = ensureCtx();
    if (!c) return;
    if (c.state === "suspended") {
      c.resume().then(fn).catch(() => {});
    } else {
      fn();
    }
  }

  function preloadAll() {
    const urls = new Set();
    Object.values(PACKS).forEach((p) => {
      p.keys.forEach((u) => urls.add(u));
      urls.add(p.space);
      urls.add(p.enter);
    });
    urls.forEach(async (url) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        buffers.set(url, normalizeBuffer(decoded, 0.085));
      } catch {}
    });
  }

  function playBuffer(url, volume = 0.72, rateJitter = 0.022) {
    const buf = buffers.get(url);
    if (!buf || !ctx) return false;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 1 + (Math.random() * 2 - 1) * rateJitter;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
    return true;
  }

  // 与真实轴体响度对齐的温润水滴声
  function playSoftDrop(pitch = 520, vol = 0.085, delay = 0) {
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch * 0.86, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.52, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  function pickKeyUrl(pack, code) {
    if (code === "Space") return pack.space;
    if (code === "Enter" || code === "Backspace") return pack.enter;
    let hash = 0;
    const str = String(code || "");
    for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    return pack.keys[hash % pack.keys.length];
  }

  function playStrike(hit, code = "") {
    if (mode === "off") return;
    withReadyAudio(() => {
      if (PACKS[mode]) {
        const url = pickKeyUrl(PACKS[mode], code);
        playBuffer(url, 0.72, mode === "tick" ? 0.035 : 0.022);
        if (hit) playSoftDrop(660, 0.022, 0.075);
        return;
      }
      playSoftDrop(hit ? 640 : 480, hit ? 0.09 : 0.068, 0);
    });
  }

  function playPlop() {
    if (mode === "off") return;
    withReadyAudio(() => playSoftDrop(500, 0.06, 0));
  }

  function cycleMode() {
    const order = ["water", "cream", "boxwhite", "tick", "off"];
    mode = order[(order.indexOf(mode) + 1) % order.length];
    if (mode !== "off") {
      ensureCtx();
      setTimeout(() => playStrike(false, "KeyF"), 40);
    }
    return mode;
  }

  function getLabel() {
    if (mode === "cream") return "声音：奶油轴";
    if (mode === "boxwhite") return "声音：白轴";
    if (mode === "tick") return "声音：轻叩";
    if (mode === "water") return "声音：水滴";
    return "声音：关";
  }

  // 手机端随便点屏幕任意位置（touchstart / touchend / pointerdown / click / keydown）立即解锁声音
  function unlockAnywhere() {
    if (mode !== "off") ensureCtx();
  }
  ["touchstart", "touchend", "pointerdown", "click", "keydown"].forEach((evt) => {
    window.addEventListener(evt, unlockAnywhere, { passive: true });
  });

  return { playStrike, playPlop, cycleMode, getLabel };
})();
