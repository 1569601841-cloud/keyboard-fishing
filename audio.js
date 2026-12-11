window.FISHING_AUDIO = (() => {
  let ctx = null;
  let noiseBuf = null;
  let muted = false;

  function ensure() {
    if (muted) return false;
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume();
    if (!noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    return true;
  }

  // 1. 清脆机械键盘轴体触发声（高通脆响 + PBT 键帽高频轻叩，不闷重）
  function playKeyTap() {
    if (!ensure()) return;
    const now = ctx.currentTime;

    // 轴体脆咔（短促高频噪声）
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(3400 + Math.random() * 600, now);
    hp.Q.setValueAtTime(1.6, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.065, now);
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.012);
    src.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.015);

    // 键帽回弹轻脆泛音
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1650 + Math.random() * 220, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.016);
    oGain.gain.setValueAtTime(0.028, now);
    oGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  // 2. 晶莹水滴声（上扬气泡频率滑升）
  function playPlop(pitch = 560, delay = 0, vol = 0.075) {
    if (!ensure()) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch * 0.78, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.92, now + 0.065);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  // 3. 鱼钩轻拍水面水花声（短促带通水汽嘶响）
  function playWaterSlap(intensity = 1, delay = 0.05) {
    if (!ensure()) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1750, now);
    bp.frequency.exponentialRampToValueAtTime(920, now + 0.09);
    bp.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055 * intensity, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.12);
  }

  // 4. 钓中鱼：鱼钩拍水 + 双颗晶莹水滴 + 轻盈风铃泛音
  function playCatch(isRare = false) {
    if (!ensure()) return;
    playWaterSlap(1.1, 0.06);
    playPlop(620, 0.06, 0.07);
    playPlop(880, 0.12, 0.06);

    const now = ctx.currentTime + 0.11;
    const notes = isRare ? [659.25, 880, 1174.66] : [587.33, 880];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.048, now + i * 0.06 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.06 + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.4);
    });
  }

  // 5. 敲空：清脆鱼钩轻拍水面 + 单颗水滴，轻巧不沉闷
  function playSpook() {
    if (!ensure()) return;
    playWaterSlap(0.75, 0.06);
    playPlop(460, 0.07, 0.055);
  }

  return {
    playKeyTap,
    playPlop,
    playCatch,
    playSpook,
    toggleMute() {
      muted = !muted;
      return muted;
    }
  };
})();
