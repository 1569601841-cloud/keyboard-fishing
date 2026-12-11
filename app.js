(() => {
  const { layout, mobileLayout, wordPools } = window.FISHING_DATA;
  const audio = window.FISHING_AUDIO;

  const pondCanvas = document.getElementById("pondCanvas");
  const rigCanvas = document.getElementById("rigCanvas");
  const keyboardRows = document.getElementById("keyboardRows");
  const basketEl = document.getElementById("basket");
  const countText = document.getElementById("countText");
  const statusText = document.getElementById("statusText");
  const popLayer = document.getElementById("popLayer");
  const poemBtn = document.getElementById("poemBtn");
  const releaseBtn = document.getElementById("releaseBtn");
  const muteBtn = document.getElementById("muteBtn");
  const cardModal = document.getElementById("cardModal");
  const poemTitle = document.getElementById("poemTitle");
  const poemSource = document.getElementById("poemSource");
  const poemText = document.getElementById("poemText");
  const poemWords = document.getElementById("poemWords");
  const copyPoemBtn = document.getElementById("copyPoemBtn");
  const releaseAfterPoemBtn = document.getElementById("releaseAfterPoemBtn");

  const MAX_WORDS = 5;
  const keyMap = new Map();
  let catches = [];
  let keyRectsCache = [];

  // AI 活水词塘：后台源源不断补充全新两字词，与本地底库混合，敲键 0 延迟
  const aiQueue = { silver: [], koi: [], ink: [] };
  const recentHistory = [];
  let refilling = false;

  async function refillAiWords() {
    if (refilling) return;
    refilling = true;
    try {
      const resp = await fetch("/api/words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exclude: recentHistory.slice(-40) })
      });
      if (!resp.ok) return;
      const data = await resp.json();
      ["silver", "koi", "ink"].forEach((k) => {
        if (Array.isArray(data[k])) {
          data[k].forEach((w) => {
            if (typeof w === "string" && w.length === 2 && !aiQueue[k].includes(w)) {
              aiQueue[k].push(w);
            }
          });
        }
      });
    } catch {} finally {
      refilling = false;
    }
  }

  let isMobileMode = null;

  function renderKeyboard(force = false) {
    const nextMobile = window.matchMedia("(max-width: 640px) and (pointer: coarse)").matches;
    if (!force && nextMobile === isMobileMode) return;
    isMobileMode = nextMobile;

    keyboardRows.innerHTML = "";
    keyMap.clear();
    const activeLayout = nextMobile && mobileLayout ? mobileLayout : layout;

    activeLayout.forEach((row, rIdx) => {
      const rowEl = document.createElement("div");
      rowEl.className = "row" + (nextMobile && rIdx === 1 ? " mobile-row-indent" : "");
      row.forEach((k) => {
        const el = document.createElement("div");
        el.className = "key" + (k.isEnter ? " enter-key" : "");
        el.style.setProperty("--u", k.u || 1);
        el.textContent = k.label;
        el.dataset.code = k.code;
        el.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          handleStrike(k.code, el);
        });
        rowEl.appendChild(el);
        keyMap.set(k.code, el);
      });
      keyboardRows.appendChild(rowEl);
    });
    refreshKeyRects();
  }

  function refreshKeyRects() {
    keyRectsCache = [];
    keyMap.forEach((el, code) => {
      const r = el.getBoundingClientRect();
      keyRectsCache.push({ code, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height });
    });
  }

  renderKeyboard(true);
  window.addEventListener("resize", () => {
    renderKeyboard(false);
    refreshKeyRects();
  });

  // 彻底阻止移动端（尤其 iOS Safari / 微信浏览器）连点按键时触发双击放大
  let lastTouchEnd = 0;
  document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 320 && !e.target.closest(".poem-text")) {
      e.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });
  document.addEventListener("gesturestart", (e) => e.preventDefault());

  const water = window.createWaterScene(pondCanvas, rigCanvas, () => keyRectsCache);
  water.start((activeCodes) => {
    keyMap.forEach((el, code) => el.classList.toggle("has-fish", activeCodes.has(code)));
  });

  function pickWord(kind) {
    const k = aiQueue[kind] ? kind : "silver";
    const used = new Set(catches.map((c) => c.text));
    let chosen = null;

    // 75% 概率优先捞 AI 新鲜生成的两字词，其余混入本地经典储备词
    if (aiQueue[k].length > 0 && Math.random() < 0.75) {
      while (aiQueue[k].length > 0 && !chosen) {
        const candidate = aiQueue[k].shift();
        if (!used.has(candidate)) chosen = candidate;
      }
    }

    if (!chosen) {
      const pool = wordPools[k] || wordPools.silver;
      const fresh = pool.filter((w) => !used.has(w));
      const list = fresh.length ? fresh : pool;
      chosen = list[Math.floor(Math.random() * list.length)];
    }

    recentHistory.push(chosen);
    if (recentHistory.length > 60) recentHistory.shift();

    // AI 新鲜词库存不足 6 个时，后台静默补充下一波
    const totalAiLeft = aiQueue.silver.length + aiQueue.koi.length + aiQueue.ink.length;
    if (totalAiLeft < 6) refillAiWords();

    return chosen;
  }

  function handleStrike(code, el) {
    if (!el) return;
    el.classList.add("pressed");
    setTimeout(() => el.classList.remove("pressed"), 120);

    const r = el.getBoundingClientRect();
    const keyInfo = { code, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height };
    const result = water.tryCatchAtKey(keyInfo);
    audio.playStrike(result.hit, code);

    if (result.hit) {
      const word = pickWord(result.kind);
      const pop = document.createElement("div");
      pop.className = "pop-word";
      pop.textContent = word;
      pop.style.left = `${keyInfo.cx}px`;
      pop.style.top = `${Math.max(46, keyInfo.cy - 14)}px`;
      popLayer.appendChild(pop);
      setTimeout(() => pop.remove(), 1450);

      let releasedWord = null;
      if (catches.length >= MAX_WORDS) {
        const dropIdx = Math.floor(Math.random() * catches.length);
        releasedWord = catches.splice(dropIdx, 1)[0].text;
        water.releaseFishes(1);
      }

      catches.push({ text: word, kind: result.kind });
      renderBasket();
      if (releasedWord) {
        statusText.textContent = `词篓已满，「${releasedWord}」溜回水里，摸到了「${word}」`;
      } else {
        statusText.textContent = catches.length >= 3
          ? `摸到了「${word}」——可以点底部「把鱼写成诗」了`
          : `摸到了「${word}」，继续看准水底的鱼敲下去`;
      }
    } else {
      statusText.textContent = "差一点，敲空了，水底的鱼被吓跑了";
    }
  }

  function renderBasket() {
    countText.textContent = `已摸到 ${catches.length} / ${MAX_WORDS} 个词`;
    poemBtn.style.display = catches.length >= 3 ? "inline-block" : "none";
    releaseBtn.style.display = catches.length > 0 ? "inline-block" : "none";
    basketEl.innerHTML = "";

    if (!catches.length) {
      const empty = document.createElement("span");
      empty.className = "basket-empty";
      empty.textContent = "表面在认真打字，其实在水底摸鱼——等鱼游进键位敲下去，攒够三个词就能织成一首诗，读完放生";
      basketEl.appendChild(empty);
      return;
    }

    catches.forEach((item, idx) => {
      const chip = document.createElement("span");
      chip.className = `catch-chip ${item.kind}`;
      chip.textContent = item.text;
      chip.title = "点击把这条鱼放回水里";
      chip.addEventListener("click", () => {
        catches.splice(idx, 1);
        audio.playPlop(360);
        water.releaseFishes(1);
        renderBasket();
      });
      basketEl.appendChild(chip);
    });
  }

  function releaseAllFishes(msg) {
    const n = catches.length;
    catches = [];
    if (n > 0) {
      audio.playPlop(320);
      water.releaseFishes(n);
    }
    renderBasket();
    if (msg) statusText.textContent = msg;
  }

  function fallbackPoem(words) {
    const s = [...words].sort(() => Math.random() - 0.5);
    const lines = [];
    for (let i = 0; i < s.length; i += 2) {
      lines.push(s[i + 1] ? `${s[i]}，落在${s[i + 1]}旁边` : `只剩${s[i]}在水面轻晃`);
    }
    return { title: "水面片刻", poem: lines.join("\n"), source: "摸鱼诗" };
  }

  async function generatePoem() {
    const words = catches.map((c) => c.text);
    cardModal.classList.add("open");
    poemTitle.textContent = "正在把鱼写成诗…";
    poemSource.textContent = "摸鱼诗";
    poemText.textContent = "水面安静下来，字词正在重新落位……";
    poemWords.textContent = `所用字词：${words.join(" · ")}`;

    try {
      const resp = await fetch("/api/poem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words })
      });
      if (resp.ok) {
        const data = await resp.json();
        poemTitle.textContent = data.title || "摸鱼诗";
        poemText.textContent = data.poem;
        poemSource.textContent = "摸鱼诗";
        return;
      }
    } catch {}

    const fb = fallbackPoem(words);
    poemTitle.textContent = fb.title;
    poemText.textContent = fb.poem;
    poemSource.textContent = fb.source;
  }

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (cardModal.classList.contains("open")) {
      if (e.key === "Escape") cardModal.classList.remove("open");
      return;
    }
    if (e.code === "Space" || e.code === "Tab") e.preventDefault();
    const el = keyMap.get(e.code);
    if (el) handleStrike(e.code, el);
  });

  poemBtn.addEventListener("click", generatePoem);
  releaseBtn.addEventListener("click", () => releaseAllFishes("鱼都放回水里游走了"));
  releaseAfterPoemBtn.addEventListener("click", () => {
    cardModal.classList.remove("open");
    releaseAllFishes("诗留下来了，鱼已经放回水里");
  });
  cardModal.addEventListener("click", (e) => { if (e.target === cardModal) cardModal.classList.remove("open"); });

  copyPoemBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(`${poemTitle.textContent}\n\n${poemText.textContent}`).then(() => {
      copyPoemBtn.textContent = "已复制";
      setTimeout(() => (copyPoemBtn.textContent = "复制诗句"), 1200);
    });
  });

  muteBtn.addEventListener("click", () => {
    audio.cycleMode();
    muteBtn.textContent = audio.getLabel();
  });
  muteBtn.textContent = audio.getLabel();

  renderBasket();
  // 页面打开后静默注入第一波 AI 两字新词
  setTimeout(refillAiWords, 1000);
})();
