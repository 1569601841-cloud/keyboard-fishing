window.FISHING_AUDIO = (() => {
  let ctx = null;
  // 声音模式：'cream'（奶油轴麻将音）| 'boxwhite'（凯华白轴）| 'water'（轻水滴）| 'off'（关）
  let mode = "cream";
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
    }
  };

  function ensureCtx() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume();
    if (!loadingStarted) {
      loadingStarted = true;
      preloadAll();
    }
    return ctx;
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
        buffers.set(url, decoded);
      } catch {}
    });
  }

  function playBuffer(url, volume = 0.65, rateJitter = 0.025) {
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

  // 极轻、极克制的单颗水滴声
  function playSoftDrop(pitch = 520, vol = 0.026, delay = 0) {
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch * 0.86, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, now + 0.05);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.068);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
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
    ensureCtx();

    if (mode === "cream" || mode === "boxwhite") {
      const pack = PACKS[mode];
      const url = pickKeyUrl(pack, code);
      const vol = mode === "cream" ? 0.72 : 0.58;
      playBuffer(url, vol, 0.022);
      // 钓中鱼时只在落水瞬间补一丝极微弱的轻水滴，几乎像呼吸，绝不抢戏
      if (hit) playSoftDrop(660, 0.015, 0.08);
      return;
    }

    // 纯水滴模式
    playSoftDrop(hit ? 640 : 470, hit ? 0.032 : 0.02, 0);
  }

  function playPlop() {
    if (mode === "off") return;
    ensureCtx();
    playSoftDrop(490, 0.022, 0);
  }

  function cycleMode() {
    const order = ["cream", "boxwhite", "water", "off"];
    mode = order[(order.indexOf(mode) + 1) % order.length];
    if (mode !== "off") {
      ensureCtx();
      // 切换时轻试一声当前轴体/水滴，立刻听出区别
      setTimeout(() => playStrike(false, "KeyF"), 40);
    }
    return mode;
  }

  function getLabel() {
    if (mode === "cream") return "声音：奶油轴";
    if (mode === "boxwhite") return "声音：白轴";
    if (mode === "water") return "声音：水滴";
    return "声音：关";
  }

  // 页面加载后预热一次，首次交互后自动解码
  window.addEventListener("pointerdown", () => { if (mode !== "off") ensureCtx(); }, { once: true });
  window.addEventListener("keydown", () => { if (mode !== "off") ensureCtx(); }, { once: true });

  return { playStrike, playPlop, cycleMode, getLabel };
})();
