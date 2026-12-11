window.createWaterScene = function createWaterScene(pondCanvas, rigCanvas, getKeyRects) {
  const pCtx = pondCanvas.getContext("2d");
  const rCtx = rigCanvas.getContext("2d");
  let W = 0, H = 0;

  const ripples = [];
  const droplets = [];
  const fishes = [];
  let activeHook = null; // { x, targetY, y, phase: 'drop'|'hold'|'lift', t, hit, caughtKind }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    [pondCanvas, rigCanvas].forEach((c) => {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  function pickFishKind() {
    const r = Math.random();
    if (r < 0.24) return "koi";
    if (r < 0.38) return "ink";
    return "silver";
  }

  function pickTargetPoint(kind) {
    const rects = getKeyRects();
    // 约 35% 的概率游向键盘之外的开阔湖面（上方、左右、角落），其余游进键位正中
    if (!rects.length || Math.random() < 0.35) {
      const margin = 45;
      return {
        cx: margin + Math.random() * Math.max(100, W - margin * 2),
        cy: margin + Math.random() * Math.max(100, H - margin * 2),
        code: null
      };
    }
    if (kind === "ink") {
      const deep = rects.filter((k) => k.code === "Enter" || k.code === "Space");
      if (deep.length && Math.random() < 0.55) return deep[Math.floor(Math.random() * deep.length)];
    }
    return rects[Math.floor(Math.random() * rects.length)];
  }

  function randomEdgeSpawn() {
    const edge = Math.floor(Math.random() * 4);
    const pad = 42;
    if (edge === 0) return { x: -pad, y: H * (0.1 + Math.random() * 0.8) };
    if (edge === 1) return { x: W + pad, y: H * (0.1 + Math.random() * 0.8) };
    if (edge === 2) return { x: W * (0.1 + Math.random() * 0.8), y: -pad };
    return { x: W * (0.1 + Math.random() * 0.8), y: H + pad };
  }

  function createFish(spawnX, spawnY) {
    const kind = pickFishKind();
    const target = pickTargetPoint(kind);
    const edgePos = randomEdgeSpawn();
    const x = spawnX ?? edgePos.x;
    const y = spawnY ?? edgePos.y;
    return {
      kind, x, y,
      tx: target.cx, ty: target.cy, targetCode: target.code,
      angle: Math.atan2(target.cy - y, target.cx - x),
      speed: kind === "koi" ? 1.48 : kind === "ink" ? 0.82 : 1.05,
      size: kind === "koi" ? 15.5 : kind === "ink" ? 16.5 : 13,
      phase: Math.random() * Math.PI * 2,
      dwell: 0,
      spooked: 0
    };
  }

  function initFishes() {
    fishes.length = 0;
    // 所有鱼均从屏幕四边外分批游入，绝不凭空出现
    for (let i = 0; i < 12; i++) {
      setTimeout(() => {
        if (fishes.length < 13) fishes.push(createFish());
      }, i * 320);
    }
  }

  function spawnRipple(x, y, maxR = 64, speed = 1.2, alpha = 0.56, color = "220, 248, 255") {
    ripples.push({ x, y, r: 4, maxR, speed, alpha, color });
  }

  function spawnSplash(x, y, count = 9) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 1.1 + Math.random() * 2.4;
      droplets.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1, r: 1.4 + Math.random() * 1.8 });
    }
  }

  function tryCatchAtKey(keyInfo) {
    const padX = keyInfo.w * 0.56 + 10;
    const padY = keyInfo.h * 0.56 + 10;

    let hitIdx = -1;
    let bestDist = Infinity;
    fishes.forEach((f, idx) => {
      if (f.spooked > 0) return;
      const dx = Math.abs(f.x - keyInfo.cx);
      const dy = Math.abs(f.y - keyInfo.cy);
      if (dx <= padX && dy <= padY) {
        const d = Math.hypot(dx, dy);
        if (d < bestDist) { bestDist = d; hitIdx = idx; }
      }
    });

    if (hitIdx >= 0) {
      const caught = fishes.splice(hitIdx, 1)[0];
      activeHook = {
        x: keyInfo.cx, targetY: keyInfo.cy, y: -28,
        phase: "drop", t: 0, hit: true, caughtKind: caught.kind
      };
      setTimeout(() => { if (fishes.length < 13) fishes.push(createFish()); }, 1100 + Math.random() * 1400);
      return { hit: true, kind: caught.kind };
    }

    activeHook = { x: keyInfo.cx, targetY: keyInfo.cy, y: -28, phase: "drop", t: 0, hit: false, caughtKind: null };
    fishes.forEach((f) => {
      const dx = f.x - keyInfo.cx, dy = f.y - keyInfo.cy;
      if (Math.hypot(dx, dy) < 185) {
        f.angle = Math.atan2(dy, dx);
        f.spooked = 45;
        f.dwell = 0;
      }
    });
    return { hit: false };
  }

  function releaseFishes(count) {
    const n = Math.min(count, 8);
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const rx = W * (0.35 + Math.random() * 0.3);
        const ry = H * (0.45 + Math.random() * 0.25);
        spawnRipple(rx, ry, 58, 1.1, 0.62);
        spawnSplash(rx, ry, 6);
        if (fishes.length < 13) fishes.push(createFish(rx, ry));
      }, i * 110);
    }
  }

  function drawPureFish(ctx, kind, x, y, angle, size, wag, alphaScale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alphaScale;

    ctx.fillStyle = "rgba(5, 20, 28, 0.22)";
    ctx.beginPath();
    ctx.ellipse(-2, 4, size * 1.02, size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    const bodyColor = kind === "koi" ? "rgba(232, 108, 72, 0.76)"
      : kind === "ink" ? "rgba(18, 42, 54, 0.74)" : "rgba(196, 236, 246, 0.54)";
    const tailColor = kind === "koi" ? "rgba(248, 224, 210, 0.68)"
      : kind === "ink" ? "rgba(42, 82, 98, 0.52)" : "rgba(218, 246, 255, 0.4)";

    ctx.fillStyle = tailColor;
    ctx.beginPath();
    ctx.moveTo(-size * 0.75, 0);
    ctx.quadraticCurveTo(-size * 1.35, -size * 0.15 + wag * 0.5, -size * 1.68, -size * 0.46 + wag);
    ctx.quadraticCurveTo(-size * 1.38, wag * 0.3, -size * 1.68, size * 0.46 + wag);
    ctx.quadraticCurveTo(-size * 1.35, size * 0.15 + wag * 0.5, -size * 0.75, 0);
    ctx.fill();

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(size * 1.05, 0);
    ctx.quadraticCurveTo(size * 0.35, -size * 0.44, -size * 0.85, 0);
    ctx.quadraticCurveTo(size * 0.35, size * 0.44, size * 1.05, 0);
    ctx.fill();

    if (kind === "koi") {
      ctx.fillStyle = "rgba(255, 248, 240, 0.66)";
      ctx.beginPath();
      ctx.ellipse(size * 0.15, 0, size * 0.32, size * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 绘制弯曲成鱼钩造型的古典钢笔尖（从湖面上方垂落）
  function drawFountainPenHook(x, y, now, hookedKind) {
    const sway = Math.sin(now * 0.008) * 0.06;
    // 从湖面上方垂下的极细钓线
    rCtx.save();
    rCtx.beginPath();
    rCtx.moveTo(x, -10);
    rCtx.lineTo(x, y - 24);
    rCtx.strokeStyle = "rgba(232, 248, 255, 0.52)";
    rCtx.lineWidth = 1;
    rCtx.stroke();

    rCtx.translate(x, y - 24);
    rCtx.rotate(sway);

    // 1. 笔杆收口环（黑漆配暖金）
    rCtx.fillStyle = "#222b30";
    rCtx.fillRect(-3.2, -4, 6.4, 7);
    rCtx.fillStyle = "#d9b775";
    rCtx.fillRect(-3.6, 2, 7.2, 2.2);

    // 2. 钢笔尖主体（菱形笔肩）
    const nibGrad = rCtx.createLinearGradient(-7, 4, 7, 24);
    nibGrad.addColorStop(0, "#f2dfb5");
    nibGrad.addColorStop(0.55, "#caa25a");
    nibGrad.addColorStop(1, "#9a7638");
    rCtx.fillStyle = nibGrad;
    rCtx.beginPath();
    rCtx.moveTo(-3.2, 4.2);
    rCtx.lineTo(-7.2, 13.5);
    rCtx.lineTo(-2.4, 24);
    rCtx.lineTo(2.4, 24);
    rCtx.lineTo(7.2, 13.5);
    rCtx.lineTo(3.2, 4.2);
    rCtx.closePath();
    rCtx.fill();

    // 呼吸孔与中缝
    rCtx.fillStyle = "#1c2b33";
    rCtx.beginPath();
    rCtx.arc(0, 14, 1.4, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.strokeStyle = "rgba(28, 43, 51, 0.72)";
    rCtx.lineWidth = 0.9;
    rCtx.beginPath();
    rCtx.moveTo(0, 15.2);
    rCtx.lineTo(0, 23.5);
    rCtx.stroke();

    // 3. 笔尖末端优雅弯曲成的 J 形鱼钩与倒刺
    rCtx.strokeStyle = "#e5c886";
    rCtx.lineWidth = 2.1;
    rCtx.lineCap = "round";
    rCtx.beginPath();
    rCtx.moveTo(0, 23.5);
    rCtx.bezierCurveTo(0, 35, 13, 35, 13, 25.5);
    rCtx.stroke();
    // 钩尖倒刺
    rCtx.beginPath();
    rCtx.moveTo(13, 25.5);
    rCtx.lineTo(10.2, 28.2);
    rCtx.stroke();

    // 若钓中鱼，提钩时小鱼挂在钢笔鱼钩弯弧上轻轻摆尾
    if (hookedKind) {
      const wiggle = Math.sin(now * 0.03) * 5;
      drawPureFish(rCtx, hookedKind, 12, 33, -Math.PI * 0.45, 11.5, wiggle, 0.92);
    }
    rCtx.restore();
  }

  function updateAndDrawPond(now, onActiveKeys) {
    pCtx.clearRect(0, 0, W, H);
    const t = now * 0.00042;

    for (let i = 0; i < 6; i++) {
      const cx = W * (0.14 + 0.15 * i) + Math.sin(t * 1.05 + i * 1.7) * 85;
      const cy = H * (0.24 + 0.46 * (i % 2 ? 0.82 : 0.28)) + Math.cos(t * 0.85 + i * 1.3) * 60;
      const rad = Math.min(W, H) * (0.24 + 0.05 * Math.sin(t + i));
      const g = pCtx.createRadialGradient(cx, cy, 8, cx, cy, rad);
      g.addColorStop(0, "rgba(182, 236, 248, 0.13)");
      g.addColorStop(1, "rgba(122, 198, 218, 0)");
      pCtx.fillStyle = g;
      pCtx.fillRect(0, 0, W, H);
    }

    const activeCodes = new Set();
    const rects = getKeyRects();

    fishes.forEach((f) => {
      if (f.spooked > 0) {
        f.spooked -= 1;
        f.x += Math.cos(f.angle) * 3.4;
        f.y += Math.sin(f.angle) * 3.4;
        if (f.spooked === 0) {
          const next = pickTargetPoint(f.kind);
          f.tx = next.cx; f.ty = next.cy; f.targetCode = next.code;
        }
      } else if (f.dwell > 0) {
        f.dwell -= 1;
        f.x += (f.tx - f.x) * 0.06;
        f.y += (f.ty - f.y) * 0.06;
        if (f.targetCode) activeCodes.add(f.targetCode);
        if (f.dwell <= 0) {
          const next = pickTargetPoint(f.kind);
          f.tx = next.cx; f.ty = next.cy; f.targetCode = next.code;
        }
      } else {
        const dx = f.tx - f.x, dy = f.ty - f.y;
        if (Math.hypot(dx, dy) < 12) {
          f.dwell = f.targetCode
            ? (f.kind === "koi" ? 75 + Math.random() * 55 : 105 + Math.random() * 75)
            : (25 + Math.random() * 30);
        } else {
          const desired = Math.atan2(dy, dx);
          let diff = desired - f.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          f.angle += diff * 0.07;
          f.x += Math.cos(f.angle) * f.speed;
          f.y += Math.sin(f.angle) * f.speed;
        }
      }

      if (f.spooked === 0) {
        for (let i = 0; i < rects.length; i++) {
          const k = rects[i];
          if (Math.abs(f.x - k.cx) <= k.w * 0.42 && Math.abs(f.y - k.cy) <= k.h * 0.42) {
            activeCodes.add(k.code);
            break;
          }
        }
      }
      const wag = Math.sin(now * (f.spooked > 0 ? 0.022 : 0.009) + f.phase) * 4.2;
      drawPureFish(pCtx, f.kind, f.x, f.y, f.angle, f.size, wag);
    });

    onActiveKeys(activeCodes);

    if (Math.random() < 0.02 && W > 0) spawnRipple(Math.random() * W, Math.random() * H, 26, 0.38, 0.2);
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += rp.speed;
      const pct = 1 - rp.r / rp.maxR;
      if (pct <= 0) { ripples.splice(i, 1); continue; }
      pCtx.beginPath();
      pCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      pCtx.strokeStyle = `rgba(${rp.color}, ${(pct * rp.alpha).toFixed(3)})`;
      pCtx.lineWidth = 1.3;
      pCtx.stroke();
    }
  }

  function drawRig(now) {
    rCtx.clearRect(0, 0, W, H);
    if (activeHook) {
      if (activeHook.phase === "drop") {
        activeHook.y += (activeHook.targetY - activeHook.y) * 0.14 + 3.2;
        if (activeHook.y >= activeHook.targetY) {
          activeHook.y = activeHook.targetY;
          activeHook.phase = "hold";
          activeHook.t = 0;
          if (activeHook.hit) {
            spawnRipple(activeHook.x, activeHook.targetY, 88, 1.45, 0.74);
            spawnRipple(activeHook.x, activeHook.targetY, 44, 0.85, 0.36, "20, 44, 58");
            spawnSplash(activeHook.x, activeHook.targetY, 13);
          } else {
            spawnRipple(activeHook.x, activeHook.targetY, 62, 1.25, 0.5);
            spawnSplash(activeHook.x, activeHook.targetY, 5);
          }
        }
      } else if (activeHook.phase === "hold") {
        activeHook.t += 1;
        if (activeHook.t > (activeHook.hit ? 22 : 15)) activeHook.phase = "lift";
      } else {
        activeHook.y -= activeHook.hit ? 6.5 : 9.5;
        if (activeHook.y < -64) activeHook = null;
      }
      if (activeHook) {
        const showFish = activeHook.hit && activeHook.phase !== "drop" ? activeHook.caughtKind : null;
        drawFountainPenHook(activeHook.x, activeHook.y, now, showFish);
      }
    }

    for (let i = droplets.length - 1; i >= 0; i--) {
      const d = droplets[i];
      d.x += d.vx; d.y += d.vy; d.vy += 0.14; d.life -= 0.036;
      if (d.life <= 0) { droplets.splice(i, 1); continue; }
      rCtx.beginPath(); rCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      rCtx.fillStyle = `rgba(232, 251, 255, ${(d.life * 0.85).toFixed(2)})`; rCtx.fill();
    }
  }

  function start(onActiveKeys) {
    resize();
    initFishes();
    window.addEventListener("resize", resize);
    const tick = (now) => {
      updateAndDrawPond(now, onActiveKeys || (() => {}));
      drawRig(now);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  return { start, tryCatchAtKey, releaseFishes };
};
