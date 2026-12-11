window.FISHING_AUDIO = (() => {
  let ctx = null;
  let noiseBuf = null;
  // 声音模式：'typing'（正常打字声） | 'water'（纯水声） | 'off'（静音）
  let mode = "typing";

  function ensure() {
    if (mode === "off") return false;
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume();
    if (!noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    return true;
  }

  // 正常打字声（自然利落、单音不叠水声）
  function playNormalType(subtleAccent = false) {
    if (!ensure()) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(subtleAccent ? 2800 : 2200 + Math.random() * 450, now);
    bp.Q.setValueAtTime(1.4, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(subtleAccent ? 0.055 : 0.045, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.014);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.018);

    // 极轻的键帽触底微音
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(subtleAccent ? 540 : 340 + Math.random() * 70, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.015);
    og.gain.setValueAtTime(subtleAccent ? 0.022 : 0.018, now);
    og.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  // 极轻水滴声（单音纯净，绝不和打字声混在一起）
  function playSoftDrop(pitch = 520, vol = 0.032) {
    if (!ensure()) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.55, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  // 统一的敲键反馈：只播当前选中的单一声音，不再叠加两种声音
  function playStrike(hit) {
    if (mode === "off") return;
    if (mode === "typing") {
      playNormalType(hit);
      return;
    }
    // 纯水声模式：敲空极轻一滴，钓中微微亮一点点，都很克制
    playSoftDrop(hit ? 640 : 460, hit ? 0.034 : 0.022);
  }

  function playPlop() {
    if (mode === "off") return;
    if (mode === "typing") {
      playNormalType(false);
    } else {
      playSoftDrop(480, 0.026);
    }
  }

  function cycleMode() {
    const order = ["typing", "water", "off"];
    mode = order[(order.indexOf(mode) + 1) % order.length];
    return mode;
  }

  function getLabel() {
    if (mode === "typing") return "声音：打字";
    if (mode === "water") return "声音：水滴";
    return "声音：关";
  }

  return { playStrike, playPlop, cycleMode, getLabel };
})();
